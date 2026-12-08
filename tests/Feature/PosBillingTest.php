<?php

use App\Enums\ImeiStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\ProductCategory;
use App\Enums\ShopStatus;
use App\Enums\StockMovementType;
use App\Enums\TaxMode;
use App\Enums\TrackingType;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Plan;
use App\Models\Product;
use App\Models\ProductImeiUnit;
use App\Models\Shop;
use App\Models\StockMovement;
use App\Models\User;
use Database\Seeders\RolePermissionAndAdminSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(RolePermissionAndAdminSeeder::class);
});

test('pos scanner resolves exact in-stock imei for active branch and customers can be quick-added and searched', function () {
    $proPlan = Plan::query()->where('slug', 'pro-shop')->firstOrFail();
    $owner = User::factory()->create();
    $owner->assignRole('shop_owner');

    $shop = Shop::factory()->create([
        'owner_id' => $owner->id,
        'plan_id' => $proPlan->id,
        'invoice_prefix' => 'IMY',
        'status' => ShopStatus::Active,
    ]);
    $shop->users()->attach($owner->id, ['role_in_shop' => 'shop_owner', 'is_default' => true]);
    $owner->forceFill(['current_shop_id' => $shop->id])->save();

    $otherShop = Shop::factory()->create(['plan_id' => $proPlan->id, 'status' => ShopStatus::Active]);

    $phone = Product::factory()->create([
        'shop_id' => $shop->id,
        'name' => 'iPhone 15',
        'brand' => 'Apple',
        'sku_code' => 'APL-IP15',
        'tracking_type' => TrackingType::Imei,
        'selling_price' => 79900,
        'gst_rate' => 18,
        'stock_quantity' => 1,
    ]);

    $unit = ProductImeiUnit::factory()->create([
        'shop_id' => $shop->id,
        'product_id' => $phone->id,
        'imei_1' => '351234567890001',
        'selling_price' => 79900,
        'status' => ImeiStatus::InStock,
    ]);

    $foreignProduct = Product::factory()->create(['shop_id' => $otherShop->id, 'stock_quantity' => 1]);
    ProductImeiUnit::factory()->create([
        'shop_id' => $otherShop->id,
        'product_id' => $foreignProduct->id,
        'imei_1' => '359999999990001',
        'status' => ImeiStatus::InStock,
    ]);

    $this->actingAs($owner)
        ->get(route('pos.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('shop/Pos/Index')
            ->has('initialProducts', 1)
            ->where('shopSettings.invoice_prefix', 'IMY')
        );

    $this->actingAs($owner)
        ->getJson(route('pos.scan', ['q' => '351234567890001']))
        ->assertOk()
        ->assertJsonPath('type', 'imei_exact')
        ->assertJsonPath('imei_unit.id', $unit->id)
        ->assertJsonPath('product.sku_code', 'APL-IP15');

    // Foreign branch IMEI must NOT resolve as exact match
    $this->actingAs($owner)
        ->getJson(route('pos.scan', ['q' => '359999999990001']))
        ->assertOk()
        ->assertJsonPath('type', 'product_list')
        ->assertJsonCount(0, 'products');

    // Quick-add customer via JSON + search
    $this->actingAs($owner)
        ->postJson(route('customers.store'), [
            'name' => 'Rohan Verma',
            'phone' => '9845098450',
            'gst_number' => '29abcde1234f1z5',
        ])
        ->assertCreated()
        ->assertJsonPath('customer.name', 'Rohan Verma')
        ->assertJsonPath('customer.gst_number', '29ABCDE1234F1Z5');

    $this->actingAs($owner)
        ->getJson(route('customers.search', ['q' => '98450']))
        ->assertOk()
        ->assertJsonCount(1, 'customers')
        ->assertJsonPath('customers.0.name', 'Rohan Verma');
});

test('pos checkout handles gst inclusive split payments with emi finance, prevents imei double-sell, and logs stock_out', function () {
    $proPlan = Plan::query()->where('slug', 'pro-shop')->firstOrFail();
    $owner = User::factory()->create();
    $owner->assignRole('shop_owner');

    $shop = Shop::factory()->create([
        'owner_id' => $owner->id,
        'plan_id' => $proPlan->id,
        'invoice_prefix' => 'INV',
        'status' => ShopStatus::Active,
    ]);
    $shop->users()->attach($owner->id, ['role_in_shop' => 'shop_owner', 'is_default' => true]);
    $owner->forceFill(['current_shop_id' => $shop->id])->save();

    $phone = Product::factory()->create([
        'shop_id' => $shop->id,
        'name' => 'iPhone 15 Pro',
        'brand' => 'Apple',
        'category' => ProductCategory::NewPhone,
        'tracking_type' => TrackingType::Imei,
        'sku_code' => 'APL-15PRO',
        'hsn_code' => '85171300',
        'gst_rate' => 18,
        'purchase_price' => 100000,
        'selling_price' => 118000,
        'stock_quantity' => 1,
    ]);

    $unit = ProductImeiUnit::factory()->create([
        'shop_id' => $shop->id,
        'product_id' => $phone->id,
        'imei_1' => '357111111111111',
        'imei_2' => '357111111111112',
        'selling_price' => 118000,
        'status' => ImeiStatus::InStock,
    ]);

    $case = Product::factory()->create([
        'shop_id' => $shop->id,
        'name' => 'MagSafe Clear Case',
        'brand' => 'Apple',
        'category' => ProductCategory::Accessory,
        'tracking_type' => TrackingType::Sku,
        'sku_code' => 'APL-CASE',
        'hsn_code' => '39269099',
        'gst_rate' => 18,
        'purchase_price' => 500,
        'selling_price' => 1180,
        'stock_quantity' => 5,
    ]);

    $checkoutResponse = $this->actingAs($owner)
        ->postJson(route('pos.checkout'), [
            'customer_id' => null,
            'tax_mode' => TaxMode::Inclusive->value,
            'items' => [
                [
                    'product_id' => $phone->id,
                    'product_imei_unit_id' => $unit->id,
                    'quantity' => 1,
                    'unit_price' => 118000,
                    'discount' => 0,
                ],
                [
                    'product_id' => $case->id,
                    'product_imei_unit_id' => null,
                    'quantity' => 2,
                    'unit_price' => 1180,
                    'discount' => 180,
                ],
            ],
            'payments' => [
                [
                    'payment_method' => PaymentMethod::Cash->value,
                    'amount' => 20000,
                ],
                [
                    'payment_method' => PaymentMethod::Upi->value,
                    'amount' => 20180,
                    'reference_no' => 'UTR998877',
                ],
                [
                    'payment_method' => PaymentMethod::EmiFinance->value,
                    'amount' => 80000,
                    'reference_no' => 'BAJ-55412',
                    'finance_provider' => 'Bajaj Finserv',
                    'emi_tenure_months' => 6,
                ],
            ],
        ]);

    $year = now()->format('Y');

    $checkoutResponse->assertCreated()
        ->assertJsonPath('invoice.invoice_number', "INV-{$year}-0001")
        ->assertJsonPath('invoice.grand_total', 120180)
        ->assertJsonPath('invoice.paid_amount', 120180)
        ->assertJsonPath('invoice.due_amount', 0)
        ->assertJsonPath('invoice.payment_status', PaymentStatus::Paid->value)
        ->assertJsonCount(2, 'invoice.items')
        ->assertJsonCount(3, 'invoice.payments');

    $invoice = Invoice::query()->firstOrFail();

    expect($invoice->items()->where('product_id', $phone->id)->firstOrFail()->imei_snapshot)
        ->toBe('357111111111111 / 357111111111112')
        ->and($unit->fresh()?->status)->toBe(ImeiStatus::Sold)
        ->and($phone->fresh()?->stock_quantity)->toBe(0)
        ->and($case->fresh()?->stock_quantity)->toBe(3)
        ->and(StockMovement::query()->where('shop_id', $shop->id)->where('type', StockMovementType::StockOut)->count())->toBe(2);

    // Attempting to sell the same IMEI again fails cleanly
    $this->actingAs($owner)
        ->postJson(route('pos.checkout'), [
            'tax_mode' => TaxMode::Inclusive->value,
            'items' => [
                [
                    'product_id' => $phone->id,
                    'product_imei_unit_id' => $unit->id,
                    'quantity' => 1,
                    'unit_price' => 118000,
                ],
            ],
            'payments' => [
                ['payment_method' => PaymentMethod::Cash->value, 'amount' => 118000],
            ],
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('items.0.product_imei_unit_id');
});

test('partial udhaar bill requires named customer, updates credit balance in exclusive tax mode, and appears in invoice history', function () {
    $proPlan = Plan::query()->where('slug', 'pro-shop')->firstOrFail();
    $owner = User::factory()->create();
    $owner->assignRole('shop_owner');

    $shop = Shop::factory()->create([
        'owner_id' => $owner->id,
        'plan_id' => $proPlan->id,
        'status' => ShopStatus::Active,
    ]);
    $shop->users()->attach($owner->id, ['role_in_shop' => 'shop_owner', 'is_default' => true]);
    $owner->forceFill(['current_shop_id' => $shop->id])->save();

    $otherShop = Shop::factory()->create(['plan_id' => $proPlan->id, 'status' => ShopStatus::Active]);
    $foreignInvoice = Invoice::query()->create([
        'shop_id' => $otherShop->id,
        'user_id' => $owner->id,
        'invoice_number' => 'INV-FOREIGN-0001',
        'tax_mode' => TaxMode::Inclusive->value,
        'subtotal' => 1000,
        'grand_total' => 1000,
        'paid_amount' => 1000,
        'due_amount' => 0,
        'payment_status' => PaymentStatus::Paid->value,
    ]);

    $customer = Customer::factory()->create([
        'shop_id' => $shop->id,
        'name' => 'Meera Iyer',
        'phone' => '9886211115',
        'credit_balance' => 500,
    ]);

    $adapter = Product::factory()->create([
        'shop_id' => $shop->id,
        'name' => 'USB-C Dock',
        'tracking_type' => TrackingType::Sku,
        'sku_code' => 'ACC-DOCK',
        'gst_rate' => 18,
        'selling_price' => 1000,
        'stock_quantity' => 10,
    ]);

    // Walk-in partial bill is rejected
    $this->actingAs($owner)
        ->postJson(route('pos.checkout'), [
            'customer_id' => null,
            'tax_mode' => TaxMode::Exclusive->value,
            'items' => [
                ['product_id' => $adapter->id, 'quantity' => 1, 'unit_price' => 1000],
            ],
            'payments' => [
                ['payment_method' => PaymentMethod::Cash->value, 'amount' => 500],
            ],
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('payments');

    // Exclusive GST: 1000 + 18% (180 -> CGST 90 + SGST 90) = 1180 total, 500 paid -> 680 Udhaar due
    $this->actingAs($owner)
        ->postJson(route('pos.checkout'), [
            'customer_id' => $customer->id,
            'tax_mode' => TaxMode::Exclusive->value,
            'items' => [
                ['product_id' => $adapter->id, 'quantity' => 1, 'unit_price' => 1000],
            ],
            'payments' => [
                ['payment_method' => PaymentMethod::Upi->value, 'amount' => 500],
            ],
        ])
        ->assertCreated()
        ->assertJsonPath('invoice.subtotal', 1000)
        ->assertJsonPath('invoice.cgst_amount', 90)
        ->assertJsonPath('invoice.sgst_amount', 90)
        ->assertJsonPath('invoice.grand_total', 1180)
        ->assertJsonPath('invoice.due_amount', 680)
        ->assertJsonPath('invoice.payment_status', PaymentStatus::Partial->value);

    expect((float) $customer->fresh()?->credit_balance)->toBe(1180.0);

    $invoice = Invoice::query()->where('shop_id', $shop->id)->firstOrFail();

    // Invoice history filters by phone and renders detail page
    $this->actingAs($owner)
        ->get(route('pos.invoices.index', ['search' => '9886211115']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('shop/Pos/Invoices')
            ->has('invoices.data', 1)
            ->where('invoices.data.0.invoice_number', $invoice->invoice_number)
        );

    $this->actingAs($owner)
        ->get(route('pos.invoices.show', $invoice))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('shop/Pos/InvoiceShow')
            ->where('invoice.invoice_number', $invoice->invoice_number)
        );

    // Cross-branch invoice detail blocked with 403
    $this->actingAs($owner)
        ->get(route('pos.invoices.show', $foreignInvoice))
        ->assertForbidden();
});
