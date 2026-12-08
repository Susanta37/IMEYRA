<?php

namespace App\Services;

use App\Enums\ImeiStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\StockMovementType;
use App\Enums\TaxMode;
use App\Enums\TrackingType;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\InvoicePayment;
use App\Models\Product;
use App\Models\ProductImeiUnit;
use App\Models\Shop;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PosService
{
    /**
     * Execute atomic GST checkout: lock IMEIs/SKUs, compute CGST/SGST, record split payments & stock_out.
     *
     * @param  array<string, mixed>  $validated
     */
    public function checkout(Shop $shop, User $cashier, array $validated): Invoice
    {
        return DB::transaction(function () use ($shop, $cashier, $validated): Invoice {
            $taxMode = TaxMode::from((string) $validated['tax_mode']);
            $customerId = ! empty($validated['customer_id']) ? (int) $validated['customer_id'] : null;

            /** @var Customer|null $customer */
            $customer = $customerId !== null
                ? Customer::query()
                    ->where('id', $customerId)
                    ->where('shop_id', $shop->id)
                    ->lockForUpdate()
                    ->first()
                : null;

            if ($customerId !== null && $customer === null) {
                throw ValidationException::withMessages([
                    'customer_id' => 'Selected customer does not belong to the active branch.',
                ]);
            }

            /** @var array<int, array<string, mixed>> $rawItems */
            $rawItems = $validated['items'];
            /** @var array<int, array<string, mixed>> $rawPayments */
            $rawPayments = is_array($validated['payments'] ?? null) ? $validated['payments'] : [];

            $preparedLines = [];
            $subtotal = 0.0;
            $totalDiscount = 0.0;
            $totalTax = 0.0;
            $touchedImeiProducts = [];

            foreach ($rawItems as $index => $line) {
                $productId = (int) $line['product_id'];

                /** @var Product|null $product */
                $product = Product::query()
                    ->where('id', $productId)
                    ->where('shop_id', $shop->id)
                    ->lockForUpdate()
                    ->first();

                if ($product === null || ! $product->is_active) {
                    throw ValidationException::withMessages([
                        "items.{$index}.product_id" => 'Selected product is unavailable in this branch.',
                    ]);
                }

                $unitPrice = round((float) $line['unit_price'], 2);
                $lineDiscount = round((float) ($line['discount'] ?? 0), 2);
                $quantity = (int) $line['quantity'];
                $gstRate = (float) $product->gst_rate;

                $imeiUnitId = null;
                $imeiSnapshot = null;

                if ($product->tracking_type === TrackingType::Imei) {
                    if (empty($line['product_imei_unit_id'])) {
                        throw ValidationException::withMessages([
                            "items.{$index}.product_imei_unit_id" => "Please select an IMEI unit for {$product->name}.",
                        ]);
                    }

                    $quantity = 1;
                    $requestedImeiId = (int) $line['product_imei_unit_id'];

                    /** @var ProductImeiUnit|null $imeiUnit */
                    $imeiUnit = ProductImeiUnit::query()
                        ->where('id', $requestedImeiId)
                        ->where('shop_id', $shop->id)
                        ->where('product_id', $product->id)
                        ->lockForUpdate()
                        ->first();

                    if ($imeiUnit === null || $imeiUnit->status !== ImeiStatus::InStock) {
                        throw ValidationException::withMessages([
                            "items.{$index}.product_imei_unit_id" => "Selected IMEI for {$product->name} is no longer in stock.",
                        ]);
                    }

                    $imeiUnit->forceFill(['status' => ImeiStatus::Sold->value])->save();
                    $imeiUnitId = $imeiUnit->id;
                    $imeiSnapshot = $imeiUnit->imei_2 !== null && $imeiUnit->imei_2 !== ''
                        ? "{$imeiUnit->imei_1} / {$imeiUnit->imei_2}"
                        : $imeiUnit->imei_1;

                    $touchedImeiProducts[$product->id] = $product;
                } else {
                    if ($product->stock_quantity < $quantity) {
                        throw ValidationException::withMessages([
                            "items.{$index}.quantity" => "Insufficient stock for {$product->name} ({$product->stock_quantity} left).",
                        ]);
                    }

                    $product->decrement('stock_quantity', $quantity);
                }

                $grossAmount = round($unitPrice * $quantity, 2);
                if ($lineDiscount > $grossAmount) {
                    throw ValidationException::withMessages([
                        "items.{$index}.discount" => "Discount cannot exceed line amount for {$product->name}.",
                    ]);
                }

                $netBillAmount = round($grossAmount - $lineDiscount, 2);

                if ($taxMode === TaxMode::Inclusive) {
                    $taxableBase = $gstRate > 0
                        ? round($netBillAmount / (1 + ($gstRate / 100)), 2)
                        : $netBillAmount;
                    $taxAmount = round($netBillAmount - $taxableBase, 2);
                    $lineTotal = $netBillAmount;
                } else {
                    $taxableBase = $netBillAmount;
                    $taxAmount = round($taxableBase * ($gstRate / 100), 2);
                    $lineTotal = round($taxableBase + $taxAmount, 2);
                }

                $subtotal = round($subtotal + $taxableBase, 2);
                $totalDiscount = round($totalDiscount + $lineDiscount, 2);
                $totalTax = round($totalTax + $taxAmount, 2);

                $preparedLines[] = [
                    'product' => $product,
                    'product_imei_unit_id' => $imeiUnitId,
                    'product_name' => $product->name,
                    'imei_snapshot' => $imeiSnapshot,
                    'hsn_code' => $product->hsn_code,
                    'quantity' => $quantity,
                    'unit_price' => $unitPrice,
                    'discount' => $lineDiscount,
                    'gst_rate' => $gstRate,
                    'tax_amount' => $taxAmount,
                    'line_total' => $lineTotal,
                ];
            }

            foreach ($touchedImeiProducts as $imeiProduct) {
                $imeiProduct->syncImeiStockQuantity();
            }

            $cgstAmount = round($totalTax / 2, 2);
            $sgstAmount = round($totalTax - $cgstAmount, 2);
            $rawGrandTotal = round($subtotal + $totalTax, 2);
            $grandTotal = round($rawGrandTotal, 0);
            $roundOff = round($grandTotal - $rawGrandTotal, 2);

            $paidAmount = 0.0;
            foreach ($rawPayments as $payment) {
                $paidAmount = round($paidAmount + (float) $payment['amount'], 2);
            }

            if ($paidAmount > $grandTotal + 0.01) {
                throw ValidationException::withMessages([
                    'payments' => 'Total paid amount cannot exceed the invoice grand total.',
                ]);
            }

            $dueAmount = max(0.0, round($grandTotal - $paidAmount, 2));

            if ($dueAmount > 0 && $customer === null) {
                throw ValidationException::withMessages([
                    'payments' => 'Please select or add a named customer for partial or Udhaar (credit) bills.',
                ]);
            }

            $paymentStatus = match (true) {
                $dueAmount <= 0.0 => PaymentStatus::Paid,
                $paidAmount > 0.0 => PaymentStatus::Partial,
                default => PaymentStatus::Unpaid,
            };

            $invoiceNumber = $this->generateNextInvoiceNumber($shop);

            $invoice = Invoice::query()->create([
                'shop_id' => $shop->id,
                'customer_id' => $customer?->id,
                'user_id' => $cashier->id,
                'invoice_number' => $invoiceNumber,
                'tax_mode' => $taxMode->value,
                'subtotal' => $subtotal,
                'discount_amount' => $totalDiscount,
                'cgst_amount' => $cgstAmount,
                'sgst_amount' => $sgstAmount,
                'igst_amount' => 0,
                'round_off' => $roundOff,
                'grand_total' => $grandTotal,
                'paid_amount' => $paidAmount,
                'due_amount' => $dueAmount,
                'payment_status' => $paymentStatus->value,
                'notes' => ! empty($validated['notes']) ? trim((string) $validated['notes']) : null,
            ]);

            foreach ($preparedLines as $line) {
                /** @var Product $product */
                $product = $line['product'];

                InvoiceItem::query()->create([
                    'invoice_id' => $invoice->id,
                    'product_id' => $product->id,
                    'product_imei_unit_id' => $line['product_imei_unit_id'],
                    'product_name' => $line['product_name'],
                    'imei_snapshot' => $line['imei_snapshot'],
                    'hsn_code' => $line['hsn_code'],
                    'quantity' => $line['quantity'],
                    'unit_price' => $line['unit_price'],
                    'discount' => $line['discount'],
                    'gst_rate' => $line['gst_rate'],
                    'tax_amount' => $line['tax_amount'],
                    'line_total' => $line['line_total'],
                ]);

                StockMovement::query()->create([
                    'shop_id' => $shop->id,
                    'product_id' => $product->id,
                    'supplier_id' => null,
                    'user_id' => $cashier->id,
                    'type' => StockMovementType::StockOut->value,
                    'quantity' => $line['quantity'],
                    'unit_cost' => $product->purchase_price,
                    'purchase_invoice_no' => $invoiceNumber,
                    'notes' => $line['imei_snapshot'] !== null
                        ? "Sold via {$invoiceNumber} (IMEI {$line['imei_snapshot']})"
                        : "Sold via {$invoiceNumber}",
                ]);
            }

            foreach ($rawPayments as $payment) {
                $method = PaymentMethod::from((string) $payment['payment_method']);

                InvoicePayment::query()->create([
                    'invoice_id' => $invoice->id,
                    'payment_method' => $method->value,
                    'amount' => round((float) $payment['amount'], 2),
                    'reference_no' => ! empty($payment['reference_no']) ? trim((string) $payment['reference_no']) : null,
                    'finance_provider' => $method === PaymentMethod::EmiFinance && ! empty($payment['finance_provider'])
                        ? trim((string) $payment['finance_provider'])
                        : null,
                    'emi_tenure_months' => $method === PaymentMethod::EmiFinance && ! empty($payment['emi_tenure_months'])
                        ? (int) $payment['emi_tenure_months']
                        : null,
                ]);
            }

            if ($dueAmount > 0) {
                $customer->increment('credit_balance', $dueAmount);
            }

            return $invoice->fresh(['shop', 'customer', 'cashier', 'items', 'payments']) ?? $invoice;
        });
    }

    /**
     * Format an invoice with all shop, customer, item, and split-payment details for POS & Print UI.
     *
     * @return array<string, mixed>
     */
    public function formatInvoicePayload(Invoice $invoice): array
    {
        $invoice->loadMissing(['shop', 'customer', 'cashier:id,name', 'items', 'payments']);

        return [
            'id' => $invoice->id,
            'invoice_number' => $invoice->invoice_number,
            'tax_mode' => $invoice->tax_mode->value,
            'tax_mode_label' => $invoice->tax_mode->label(),
            'subtotal' => (float) $invoice->subtotal,
            'discount_amount' => (float) $invoice->discount_amount,
            'cgst_amount' => (float) $invoice->cgst_amount,
            'sgst_amount' => (float) $invoice->sgst_amount,
            'igst_amount' => (float) $invoice->igst_amount,
            'round_off' => (float) $invoice->round_off,
            'grand_total' => (float) $invoice->grand_total,
            'paid_amount' => (float) $invoice->paid_amount,
            'due_amount' => (float) $invoice->due_amount,
            'payment_status' => $invoice->payment_status->value,
            'payment_status_label' => $invoice->payment_status->label(),
            'notes' => $invoice->notes,
            'created_at' => $invoice->created_at?->format('d M Y, h:i A'),
            'created_date' => $invoice->created_at?->toDateString(),
            'cashier_name' => $invoice->cashier->name,
            'shop' => [
                'id' => $invoice->shop->id,
                'name' => $invoice->shop->name,
                'address' => $invoice->shop->address,
                'city' => $invoice->shop->city,
                'phone' => $invoice->shop->phone,
                'gst_number' => $invoice->shop->gst_number,
                'thermal_printer_size' => $invoice->shop->thermal_printer_size,
            ],
            'customer' => $invoice->customer ? [
                'id' => $invoice->customer->id,
                'name' => $invoice->customer->name,
                'phone' => $invoice->customer->phone,
                'gst_number' => $invoice->customer->gst_number,
                'address' => $invoice->customer->address,
                'credit_balance' => (float) $invoice->customer->credit_balance,
            ] : null,
            'items' => $invoice->items->map(fn (InvoiceItem $item): array => [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'product_name' => $item->product_name,
                'imei_snapshot' => $item->imei_snapshot,
                'hsn_code' => $item->hsn_code,
                'quantity' => $item->quantity,
                'unit_price' => (float) $item->unit_price,
                'discount' => (float) $item->discount,
                'gst_rate' => (float) $item->gst_rate,
                'tax_amount' => (float) $item->tax_amount,
                'line_total' => (float) $item->line_total,
            ])->values()->all(),
            'payments' => $invoice->payments->map(fn (InvoicePayment $payment): array => [
                'id' => $payment->id,
                'payment_method' => $payment->payment_method->value,
                'payment_method_label' => $payment->payment_method->label(),
                'amount' => (float) $payment->amount,
                'reference_no' => $payment->reference_no,
                'finance_provider' => $payment->finance_provider,
                'emi_tenure_months' => $payment->emi_tenure_months,
            ])->values()->all(),
        ];
    }

    private function generateNextInvoiceNumber(Shop $shop): string
    {
        $prefix = strtoupper(trim($shop->invoice_prefix ?: 'INV'));
        $year = now()->format('Y');
        $stem = "{$prefix}-{$year}-";

        $existingNumbers = Invoice::query()
            ->where('shop_id', $shop->id)
            ->where('invoice_number', 'like', "{$stem}%")
            ->lockForUpdate()
            ->pluck('invoice_number');

        $maxSequence = 0;
        foreach ($existingNumbers as $number) {
            $suffix = substr($number, strlen($stem));
            if (is_numeric($suffix)) {
                $seq = (int) $suffix;
                if ($seq > $maxSequence) {
                    $maxSequence = $seq;
                }
            }
        }

        return $stem.str_pad((string) ($maxSequence + 1), 4, '0', STR_PAD_LEFT);
    }
}
