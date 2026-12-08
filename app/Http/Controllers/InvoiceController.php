<?php

namespace App\Http\Controllers;

use App\Enums\PaymentStatus;
use App\Models\Invoice;
use App\Services\PosService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InvoiceController extends Controller
{
    public function __construct(public PosService $posService) {}

    /**
     * Paginated sales history scoped to the active branch with Invoice #, Phone, IMEI & date filters.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $activeShop = $user->currentShop()->firstOrFail();
        $search = trim($request->string('search')->toString());
        $paymentStatus = trim($request->string('payment_status')->toString());
        $fromDate = trim($request->string('from_date')->toString());
        $toDate = trim($request->string('to_date')->toString());

        $query = Invoice::query()
            ->where('shop_id', $activeShop->id)
            ->with(['shop', 'customer', 'cashier:id,name', 'items', 'payments']);

        if ($search !== '') {
            $escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $search);
            $like = "%{$escaped}%";

            $query->where(function (Builder $builder) use ($like): void {
                $builder->where('invoice_number', 'like', $like)
                    ->orWhereHas('customer', function (Builder $custQuery) use ($like): void {
                        $custQuery->where('name', 'like', $like)
                            ->orWhere('phone', 'like', $like);
                    })
                    ->orWhereHas('items', function (Builder $itemQuery) use ($like): void {
                        $itemQuery->where('imei_snapshot', 'like', $like)
                            ->orWhere('product_name', 'like', $like);
                    });
            });
        }

        if ($paymentStatus !== '' && $paymentStatus !== 'all') {
            $query->where('payment_status', $paymentStatus);
        }

        if ($fromDate !== '') {
            $query->whereDate('created_at', '>=', $fromDate);
        }

        if ($toDate !== '') {
            $query->whereDate('created_at', '<=', $toDate);
        }

        $invoices = $query
            ->latest()
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Invoice $invoice): array => $this->posService->formatInvoicePayload($invoice));

        $todaySales = (float) Invoice::query()
            ->where('shop_id', $activeShop->id)
            ->whereDate('created_at', now()->toDateString())
            ->sum('grand_total');

        $totalReceivable = (float) Invoice::query()
            ->where('shop_id', $activeShop->id)
            ->whereIn('payment_status', [PaymentStatus::Partial->value, PaymentStatus::Unpaid->value])
            ->sum('due_amount');

        $totalInvoices = Invoice::query()
            ->where('shop_id', $activeShop->id)
            ->count();

        return Inertia::render('shop/Pos/Invoices', [
            'invoices' => $invoices,
            'stats' => [
                'total_invoices' => $totalInvoices,
                'today_sales' => $todaySales,
                'total_receivable' => $totalReceivable,
            ],
            'filters' => [
                'search' => $search,
                'payment_status' => $paymentStatus ?: 'all',
                'from_date' => $fromDate,
                'to_date' => $toDate,
            ],
        ]);
    }

    /**
     * Display full GST invoice detail view with Thermal & A4 reprint support.
     */
    public function show(Request $request, Invoice $invoice): Response
    {
        $user = $request->user();
        abort_if($user === null, 403);
        abort_if($invoice->shop_id !== $user->current_shop_id, 403);

        return Inertia::render('shop/Pos/InvoiceShow', [
            'invoice' => $this->posService->formatInvoicePayload($invoice),
        ]);
    }
}
