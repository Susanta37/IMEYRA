<?php

use App\Enums\ProductCategory;
use App\Enums\ShopStatus;
use App\Enums\StockMovementType;
use App\Enums\SupplierType;
use App\Enums\TrackingType;
use App\Models\Plan;
use App\Models\Product;
use App\Models\ProductImeiUnit;
use App\Models\Shop;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\User;
use Database\Seeders\RolePermissionAndAdminSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(RolePermissionAndAdminSeeder::class);
});

test('shop owner can list, filter, create via json quick add, update, and safely delete suppliers', function () {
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
    $foreignSupplier = Supplier::factory()->create(['shop_id' => $otherShop->id, 'name' => 'Rival Vendor']);

    // Create supplier via JSON (Quick Add modal path)
    $jsonResponse = $this->actingAs($owner)
        ->postJson(route('suppliers.store'), [
            'name' => 'Suresh Mehta',
            'company_name' => 'Metro Telecom Distributors',
            'phone' => '9845012345',
            'supplier_type' => SupplierType::Distributor->value,
            'gst_number' => '29abcde1234f1z5',
        ]);

    $jsonResponse->assertCreated()
        ->assertJsonPath('supplier.name', 'Suresh Mehta')
        ->assertJsonPath('supplier.supplier_type', 'distributor');

    $supplier = Supplier::query()->where('shop_id', $shop->id)->firstOrFail();
    expect($supplier->gst_number)->toBe('29ABCDE1234F1Z5');

    // Create second supplier (Spare Parts) via standard Inertia request
    $this->actingAs($owner)
        ->post(route('suppliers.store'), [
            'name' => 'Karan Spare Hub',
            'company_name' => 'Karan OLED Parts',
            'phone' => '9811122233',
            'email' => 'parts@karan.in',
            'supplier_type' => SupplierType::SpareParts->value,
            'city' => 'Delhi',
            'opening_balance' => 15000,
        ])
        ->assertRedirect();

    // Index page filters and counts are scoped to active shop only
    $this->actingAs($owner)
        ->get(route('suppliers.index', ['supplier_type' => 'distributor']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('shop/Suppliers/Index')
            ->where('stats.total', 2)
            ->where('stats.distributors', 1)
            ->where('stats.spare_parts', 1)
            ->has('suppliers.data', 1)
            ->where('suppliers.data.0.company_name', 'Metro Telecom Distributors')
        );

    // Update active status / city
    $this->actingAs($owner)
        ->patch(route('suppliers.update', $supplier), [
            'is_active' => false,
            'city' => 'Bengaluru',
        ])
        ->assertRedirect();

    expect($supplier->fresh()?->is_active)->toBeFalse()
        ->and($supplier->fresh()?->city)->toBe('Bengaluru');

    // Cross-branch authorization blocks updating or deleting foreign suppliers
    $this->actingAs($owner)
        ->patch(route('suppliers.update', $foreignSupplier), ['name' => 'Hacked'])
        ->assertForbidden();

    $this->actingAs($owner)
        ->delete(route('suppliers.destroy', $foreignSupplier))
        ->assertForbidden();
});

test('add product and add stock support optional supplier, invoice number, stock movements, and null-safe deletion', function () {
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

    $supplier = Supplier::factory()->create([
        'shop_id' => $shop->id,
        'name' => 'Vikram Shah',
        'company_name' => 'Shah Mobile Wholesale',
        'supplier_type' => SupplierType::Wholesaler,
    ]);

    // 1. Add IMEI Product WITH supplier + purchase_invoice_no
    $this->actingAs($owner)
        ->post(route('inventory.products.store'), [
            'name' => 'Galaxy S24',
            'brand' => 'Samsung',
            'category' => ProductCategory::NewPhone->value,
            'tracking_type' => TrackingType::Imei->value,
            'sku_code' => 'SAM-S24',
            'gst_rate' => 18,
            'purchase_price' => 62000,
            'selling_price' => 74999,
            'supplier_id' => $supplier->id,
            'purchase_invoice_no' => 'BILL-8891',
            'imei_units' => [
                ['imei_1' => '358888888888881', 'color' => 'Onyx Black', 'ram_storage' => '8GB / 256GB'],
            ],
        ])
        ->assertRedirect();

    $phone = Product::query()->where('sku_code', 'SAM-S24')->firstOrFail();
    $unit = ProductImeiUnit::query()->where('imei_1', '358888888888881')->firstOrFail();

    expect($unit->supplier_id)->toBe($supplier->id)
        ->and($unit->purchase_invoice_no)->toBe('BILL-8891');

    // 2. Add SKU Product WITHOUT supplier (Direct Purchase) + later restock WITH supplier
    $this->actingAs($owner)
        ->post(route('inventory.products.store'), [
            'name' => 'USB-C Cable 1M',
            'brand' => 'Samsung',
            'category' => ProductCategory::Accessory->value,
            'tracking_type' => TrackingType::Sku->value,
            'sku_code' => 'SAM-USBC',
            'gst_rate' => 18,
            'purchase_price' => 350,
            'selling_price' => 799,
            'stock_quantity' => 10,
            'supplier_id' => null,
        ])
        ->assertRedirect();

    $cable = Product::query()->where('sku_code', 'SAM-USBC')->firstOrFail();

    $this->actingAs($owner)
        ->post(route('inventory.products.add-stock', $cable), [
            'quantity' => 5,
            'supplier_id' => $supplier->id,
            'purchase_invoice_no' => 'BILL-8900',
        ])
        ->assertRedirect();

    expect($cable->fresh()?->stock_quantity)->toBe(15)
        ->and(StockMovement::query()->where('shop_id', $shop->id)->where('type', StockMovementType::StockIn)->count())->toBe(3);

    $skuRestockMovement = StockMovement::query()
        ->where('product_id', $cable->id)
        ->where('purchase_invoice_no', 'BILL-8900')
        ->firstOrFail();

    expect($skuRestockMovement->quantity)->toBe(5)
        ->and($skuRestockMovement->supplier_id)->toBe($supplier->id);

    // 3. Delete supplier -> existing IMEI unit and stock movements survive with supplier_id = null
    $this->actingAs($owner)
        ->delete(route('suppliers.destroy', $supplier))
        ->assertRedirect();

    expect(Supplier::query()->find($supplier->id))->toBeNull()
        ->and($unit->fresh()?->supplier_id)->toBeNull()
        ->and($unit->fresh()?->purchase_invoice_no)->toBe('BILL-8891')
        ->and($skuRestockMovement->fresh()?->supplier_id)->toBeNull();
});
