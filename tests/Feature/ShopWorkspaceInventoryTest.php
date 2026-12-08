<?php

use App\Enums\ImeiStatus;
use App\Enums\ProductCategory;
use App\Enums\ShopStatus;
use App\Enums\StockTransferStatus;
use App\Enums\TrackingType;
use App\Models\Plan;
use App\Models\Product;
use App\Models\ProductImeiUnit;
use App\Models\Shop;
use App\Models\StockTransfer;
use App\Models\Supplier;
use App\Models\User;
use Database\Seeders\RolePermissionAndAdminSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(RolePermissionAndAdminSeeder::class);
});

test('plan max_shops limit blocks extra branch creation on single-branch plans and allows enterprise multi-branch owners', function () {
    $proPlan = Plan::query()->where('slug', 'pro-shop')->firstOrFail();
    $enterprisePlan = Plan::query()->where('slug', 'multi-branch-enterprise')->firstOrFail();

    $owner = User::factory()->create();
    $owner->assignRole('shop_owner');

    $mainShop = Shop::factory()->create([
        'owner_id' => $owner->id,
        'plan_id' => $proPlan->id,
        'name' => 'Alpha Main',
        'status' => ShopStatus::Active,
    ]);
    $mainShop->users()->attach($owner->id, ['role_in_shop' => 'shop_owner', 'is_default' => true]);
    $owner->forceFill(['current_shop_id' => $mainShop->id])->save();

    $this->actingAs($owner)
        ->post(route('shops.store'), [
            'name' => 'Alpha Second',
            'city' => 'Pune',
            'address' => 'JM Road 10',
            'phone' => '9820012345',
            'business_type' => 'both',
        ])
        ->assertSessionHasErrors('branch_limit');

    expect($owner->ownedShops()->count())->toBe(1);

    // Upgrade shop to Multi-Branch Enterprise (max_shops = 10)
    $mainShop->forceFill(['plan_id' => $enterprisePlan->id])->save();

    $this->actingAs($owner)
        ->post(route('shops.store'), [
            'name' => 'Alpha Second',
            'city' => 'Pune',
            'address' => 'JM Road 10',
            'phone' => '9820012345',
            'business_type' => 'both',
            'gst_number' => '27ABCDE1234F1Z5',
            'thermal_printer_size' => '58mm',
            'invoice_prefix' => 'ALP',
        ])
        ->assertRedirect();

    $secondShop = Shop::query()->where('name', 'Alpha Second')->firstOrFail();

    expect($owner->ownedShops()->count())->toBe(2)
        ->and($secondShop->thermal_printer_size)->toBe('58mm')
        ->and($secondShop->invoice_prefix)->toBe('ALP');

    $this->actingAs($owner)
        ->patch(route('shops.update', $secondShop), [
            'name' => 'Alpha Pune Hub',
            'city' => 'Pune',
            'address' => 'FC Road 22',
            'phone' => '9820099999',
            'gst_number' => '27ABCDE1234F1Z5',
            'thermal_printer_size' => '80mm',
            'invoice_prefix' => 'APH',
        ])
        ->assertRedirect();

    expect($secondShop->fresh()?->name)->toBe('Alpha Pune Hub')
        ->and($secondShop->fresh()?->thermal_printer_size)->toBe('80mm');
});

test('owner can batch create imei products, add stock, lookup imei lifecycle, and view branch-scoped kpis', function () {
    $enterprisePlan = Plan::query()->where('slug', 'multi-branch-enterprise')->firstOrFail();
    $owner = User::factory()->create();
    $owner->assignRole('shop_owner');

    $shopA = Shop::factory()->create([
        'owner_id' => $owner->id,
        'plan_id' => $enterprisePlan->id,
        'name' => 'Branch A',
        'status' => ShopStatus::Active,
    ]);
    $shopA->users()->attach($owner->id, ['role_in_shop' => 'shop_owner', 'is_default' => true]);

    $shopB = Shop::factory()->create([
        'owner_id' => $owner->id,
        'plan_id' => $enterprisePlan->id,
        'name' => 'Branch B',
        'status' => ShopStatus::Active,
    ]);
    $shopB->users()->attach($owner->id, ['role_in_shop' => 'shop_owner', 'is_default' => false]);

    $owner->forceFill(['current_shop_id' => $shopA->id])->save();

    $supplier = Supplier::factory()->create([
        'shop_id' => $shopA->id,
        'name' => 'Metro Telecom Supply',
    ]);

    // Create IMEI product with 2 serialized units in one transaction
    $this->actingAs($owner)
        ->post(route('inventory.products.store'), [
            'name' => 'iPhone 15 Pro',
            'brand' => 'Apple',
            'model_number' => 'A3101',
            'category' => ProductCategory::NewPhone->value,
            'tracking_type' => TrackingType::Imei->value,
            'sku_code' => 'APL-IP15P',
            'hsn_code' => '85171300',
            'gst_rate' => 18,
            'purchase_price' => 100000,
            'selling_price' => 129900,
            'min_stock_alert' => 2,
            'supplier_id' => $supplier->id,
            'imei_units' => [
                [
                    'imei_1' => '351111111111111',
                    'color' => 'Natural Titanium',
                    'ram_storage' => '8GB / 256GB',
                    'purchased_at' => now()->subDays(55)->toDateString(), // Dead stock (> 45 days)
                ],
                [
                    'imei_1' => '352222222222222',
                    'color' => 'Black Titanium',
                    'ram_storage' => '8GB / 256GB',
                    'purchased_at' => now()->toDateString(),
                ],
            ],
        ])
        ->assertRedirect();

    $iphone = Product::query()->where('shop_id', $shopA->id)->where('sku_code', 'APL-IP15P')->firstOrFail();
    expect($iphone->stock_quantity)->toBe(2);

    // Add 1 more IMEI unit via add-stock endpoint
    $this->actingAs($owner)
        ->post(route('inventory.products.add-stock', $iphone), [
            'supplier_id' => $supplier->id,
            'imei_units' => [
                [
                    'imei_1' => '353333333333333',
                    'color' => 'Blue Titanium',
                    'ram_storage' => '8GB / 512GB',
                ],
            ],
        ])
        ->assertRedirect();

    expect($iphone->fresh()?->stock_quantity)->toBe(3);

    // Create low-stock SKU accessory in Shop A
    $this->actingAs($owner)
        ->post(route('inventory.products.store'), [
            'name' => '20W USB-C Adapter',
            'brand' => 'Apple',
            'category' => ProductCategory::Accessory->value,
            'tracking_type' => TrackingType::Sku->value,
            'sku_code' => 'APL-20W',
            'gst_rate' => 18,
            'purchase_price' => 1000,
            'selling_price' => 1900,
            'min_stock_alert' => 5,
            'stock_quantity' => 2,
        ])
        ->assertRedirect();

    // Verify Dashboard KPIs for Shop A: 3 * 100,000 + 2 * 1,000 = 302,000
    $this->actingAs($owner)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('shop/Dashboard')
            ->where('kpis.total_stock_value', 302000)
            ->where('kpis.active_imei_count', 3)
            ->where('kpis.low_stock_count', 1)
            ->where('kpis.dead_stock_count', 1)
        );

    // Verify exact IMEI scan search in Inventory
    $this->actingAs($owner)
        ->get(route('inventory.index', ['search' => '351111111111111']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('shop/Inventory/Index')
            ->has('products.data', 1)
            ->where('products.data.0.sku_code', 'APL-IP15P')
        );

    // Verify IMEI lookup endpoint
    $this->actingAs($owner)
        ->getJson(route('inventory.imei.lookup', '351111111111111'))
        ->assertOk()
        ->assertJsonPath('imei.is_dead_stock', true)
        ->assertJsonPath('imei.supplier.name', 'Metro Telecom Supply')
        ->assertJsonPath('imei.current_branch.name', 'Branch A');

    // Switch to Branch B: Shop A products are isolated
    $this->actingAs($owner)
        ->post(route('shops.switch'), ['shop_id' => $shopB->id])
        ->assertRedirect();

    $this->actingAs($owner)
        ->get(route('inventory.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('products.data', 0)
        );

    // All Branches View still aggregates Branch A + Branch B KPIs
    $this->actingAs($owner)
        ->get(route('dashboard', ['all_branches' => 1]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('allBranches', true)
            ->where('kpis.active_imei_count', 3)
            ->where('kpis.total_stock_value', 302000)
        );
});

test('inter-branch stock transfer moves imei units from source to destination branch on receipt', function () {
    $enterprisePlan = Plan::query()->where('slug', 'multi-branch-enterprise')->firstOrFail();
    $owner = User::factory()->create();
    $owner->assignRole('shop_owner');

    $branchA = Shop::factory()->create([
        'owner_id' => $owner->id,
        'plan_id' => $enterprisePlan->id,
        'name' => 'Main Counter',
        'status' => ShopStatus::Active,
    ]);
    $branchA->users()->attach($owner->id, ['role_in_shop' => 'shop_owner', 'is_default' => true]);

    $branchB = Shop::factory()->create([
        'owner_id' => $owner->id,
        'plan_id' => $enterprisePlan->id,
        'name' => 'Mall Kiosk',
        'status' => ShopStatus::Active,
    ]);
    $branchB->users()->attach($owner->id, ['role_in_shop' => 'shop_owner', 'is_default' => false]);

    $owner->forceFill(['current_shop_id' => $branchA->id])->save();

    $productA = Product::factory()->create([
        'shop_id' => $branchA->id,
        'sku_code' => 'SAM-S24U',
        'name' => 'Galaxy S24 Ultra',
        'tracking_type' => TrackingType::Imei,
        'stock_quantity' => 2,
    ]);

    $unit1 = ProductImeiUnit::factory()->create([
        'shop_id' => $branchA->id,
        'product_id' => $productA->id,
        'imei_1' => '359999999999991',
        'status' => ImeiStatus::InStock,
    ]);
    $unit2 = ProductImeiUnit::factory()->create([
        'shop_id' => $branchA->id,
        'product_id' => $productA->id,
        'imei_1' => '359999999999992',
        'status' => ImeiStatus::InStock,
    ]);

    // Dispatch transfer from Branch A -> Branch B
    $this->actingAs($owner)
        ->post(route('inventory.transfers.store'), [
            'to_shop_id' => $branchB->id,
            'imei_unit_ids' => [$unit1->id],
            'notes' => 'Urgent customer booking',
        ])
        ->assertRedirect();

    $transfer = StockTransfer::query()->firstOrFail();

    expect($transfer->status)->toBe(StockTransferStatus::InTransit)
        ->and($unit1->fresh()?->status)->toBe(ImeiStatus::InTransfer)
        ->and($productA->fresh()?->stock_quantity)->toBe(1);

    // Switch active branch to Branch B and confirm receipt
    $this->actingAs($owner)
        ->post(route('shops.switch'), ['shop_id' => $branchB->id])
        ->assertRedirect();

    $this->actingAs($owner)
        ->post(route('inventory.transfers.receive', $transfer))
        ->assertRedirect();

    $destinationProduct = Product::query()
        ->where('shop_id', $branchB->id)
        ->where('sku_code', 'SAM-S24U')
        ->firstOrFail();

    expect($transfer->fresh()?->status)->toBe(StockTransferStatus::Received)
        ->and($unit1->fresh()?->status)->toBe(ImeiStatus::InStock)
        ->and($unit1->fresh()?->shop_id)->toBe($branchB->id)
        ->and($unit1->fresh()?->product_id)->toBe($destinationProduct->id)
        ->and($destinationProduct->stock_quantity)->toBe(1)
        ->and($unit2->fresh()?->shop_id)->toBe($branchA->id);
});

test('owner can edit catalog products and individual imei unit details with stock count sync', function () {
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

    $supplier = Supplier::factory()->create(['shop_id' => $shop->id, 'name' => 'Apex Mobiles']);

    $phone = Product::factory()->create([
        'shop_id' => $shop->id,
        'name' => 'Pixel 8',
        'brand' => 'Google',
        'sku_code' => 'GOO-PX8',
        'tracking_type' => TrackingType::Imei,
        'stock_quantity' => 2,
    ]);

    $unit1 = ProductImeiUnit::factory()->create([
        'shop_id' => $shop->id,
        'product_id' => $phone->id,
        'imei_1' => '357777777777771',
        'color' => 'Hazel',
        'status' => ImeiStatus::InStock,
    ]);
    ProductImeiUnit::factory()->create([
        'shop_id' => $shop->id,
        'product_id' => $phone->id,
        'imei_1' => '357777777777772',
        'status' => ImeiStatus::InStock,
    ]);

    // Update product metadata
    $this->actingAs($owner)
        ->patch(route('inventory.products.update', $phone), [
            'name' => 'Google Pixel 8 5G',
            'brand' => 'Google',
            'model_number' => 'GKWS6',
            'category' => ProductCategory::NewPhone->value,
            'sku_code' => 'GOO-PX8-5G',
            'hsn_code' => '85171300',
            'gst_rate' => 18,
            'purchase_price' => 54000,
            'selling_price' => 64999,
            'min_stock_alert' => 2,
        ])
        ->assertRedirect();

    expect($phone->fresh()?->name)->toBe('Google Pixel 8 5G')
        ->and($phone->fresh()?->sku_code)->toBe('GOO-PX8-5G');

    // Update IMEI unit details and mark reserved -> stock_quantity drops from 2 to 1
    $this->actingAs($owner)
        ->patch(route('inventory.imeis.update', $unit1), [
            'imei_1' => '357777777777771',
            'imei_2' => '357777777777779',
            'serial_number' => 'SN-PX8-001',
            'color' => 'Obsidian',
            'ram_storage' => '8GB / 256GB',
            'condition' => 'open_box',
            'purchase_price' => 53000,
            'selling_price' => 62500,
            'warranty_months' => 11,
            'purchased_at' => now()->subDays(10)->toDateString(),
            'supplier_id' => $supplier->id,
            'status' => ImeiStatus::Reserved->value,
        ])
        ->assertRedirect();

    $unit1->refresh();
    expect($unit1->color)->toBe('Obsidian')
        ->and($unit1->ram_storage)->toBe('8GB / 256GB')
        ->and($unit1->imei_2)->toBe('357777777777779')
        ->and($unit1->supplier_id)->toBe($supplier->id)
        ->and($unit1->status)->toBe(ImeiStatus::Reserved)
        ->and($phone->fresh()?->stock_quantity)->toBe(1);

    // Other owner cannot edit this unit
    $otherOwner = User::factory()->create();
    $otherOwner->assignRole('shop_owner');
    $otherShop = Shop::factory()->create(['owner_id' => $otherOwner->id, 'status' => ShopStatus::Active]);
    $otherShop->users()->attach($otherOwner->id, ['role_in_shop' => 'shop_owner', 'is_default' => true]);
    $otherOwner->forceFill(['current_shop_id' => $otherShop->id])->save();

    $this->actingAs($otherOwner)
        ->patch(route('inventory.imeis.update', $unit1), [
            'imei_1' => '357777777777771',
            'condition' => 'brand_new',
            'purchase_price' => 50000,
            'selling_price' => 60000,
            'warranty_months' => 12,
            'purchased_at' => now()->toDateString(),
            'status' => ImeiStatus::InStock->value,
        ])
        ->assertForbidden();
});
