<?php

use App\Enums\ShopStatus;
use App\Models\InventoryImport;
use App\Models\Plan;
use App\Models\Product;
use App\Models\ProductImeiUnit;
use App\Models\Shop;
use App\Models\User;
use App\Services\ExcelSpreadsheetService;
use Database\Seeders\RolePermissionAndAdminSeeder;
use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(RolePermissionAndAdminSeeder::class);
});

/**
 * Helper to build a real .xlsx UploadedFile in memory/temp disk for end-to-end Excel parsing tests.
 *
 * @param  array<int, array<int, string|int|float>>  $rows
 */
function makeXlsxUpload(array $rows, string $filename = 'inventory.xlsx'): UploadedFile
{
    $headers = [
        'product_name',
        'brand',
        'sku_code',
        'category',
        'tracking_type',
        'purchase_price',
        'selling_price',
        'gst_rate',
        'hsn_code',
        'stock_quantity',
        'min_stock_alert',
        'imei_1',
        'imei_2',
        'color',
        'ram_storage',
        'condition',
        'warranty_months',
        'purchased_at',
    ];

    $binary = app(ExcelSpreadsheetService::class)->generateXlsxBinary($headers, $rows);
    $tempPath = sys_get_temp_dir().DIRECTORY_SEPARATOR.uniqid('test_xlsx_', true).'.xlsx';
    file_put_contents($tempPath, $binary);

    return new UploadedFile(
        $tempPath,
        $filename,
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        null,
        true,
    );
}

test('shop owner can download the formatted xlsx import template', function () {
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

    $response = $this->actingAs($owner)
        ->get(route('inventory.import.template'));

    $response->assertOk()
        ->assertHeader('content-type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
});

test('starter and pro plans enforce 1 excel import per month and failed imports do not consume quota', function () {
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

    // Invalid upload (14-digit IMEI) rolls back and does NOT burn quota
    $invalidFile = makeXlsxUpload([
        ['iPhone 15', 'Apple', 'APL-IP15', 'new_phone', 'imei', '70000', '79900', '18', '85171300', '1', '3', '35111111111111', '', 'Blue', '128GB', 'brand_new', '12', now()->toDateString()],
    ], 'invalid.xlsx');

    $this->actingAs($owner)
        ->post(route('inventory.import.store'), ['file' => $invalidFile])
        ->assertSessionHasErrors('file');

    expect(InventoryImport::query()->where('shop_id', $shop->id)->count())->toBe(0)
        ->and(Product::query()->where('shop_id', $shop->id)->count())->toBe(0);

    // Valid .xlsx upload with 2 grouped IMEIs + 1 SKU accessory uses the 1 monthly quota
    $validFile = makeXlsxUpload([
        ['iPhone 15', 'Apple', 'APL-IP15', 'new_phone', 'imei', '70000', '79900', '18', '85171300', '1', '3', '351111111111111', '', 'Blue', '128GB', 'brand_new', '12', now()->toDateString()],
        ['iPhone 15', 'Apple', 'APL-IP15', 'new_phone', 'imei', '70000', '79900', '18', '85171300', '1', '3', '352222222222222', '', 'Black', '128GB', 'brand_new', '12', now()->toDateString()],
        ['20W Adapter', 'Apple', 'APL-20W', 'accessory', 'sku', '900', '1900', '18', '85044090', '15', '3', '', '', 'White', '', 'brand_new', '6', now()->toDateString()],
    ], 'batch-jan.xlsx');

    $this->actingAs($owner)
        ->post(route('inventory.import.store'), ['file' => $validFile])
        ->assertRedirect();

    $iphone = Product::query()->where('shop_id', $shop->id)->where('sku_code', 'APL-IP15')->firstOrFail();
    $adapter = Product::query()->where('shop_id', $shop->id)->where('sku_code', 'APL-20W')->firstOrFail();

    expect($iphone->stock_quantity)->toBe(2)
        ->and(ProductImeiUnit::query()->where('product_id', $iphone->id)->count())->toBe(2)
        ->and($adapter->stock_quantity)->toBe(15)
        ->and(InventoryImport::query()->where('shop_id', $shop->id)->count())->toBe(1);

    // Quota shows 0 remaining on Inventory page
    $this->actingAs($owner)
        ->get(route('inventory.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('importQuota.limit', 1)
            ->where('importQuota.used', 1)
            ->where('importQuota.remaining', 0)
            ->where('importQuota.can_import', false)
            ->where('importQuota.is_unlimited', false)
        );

    // 2nd import in the same month is blocked
    $secondFile = makeXlsxUpload([
        ['OnePlus 12R', 'OnePlus', 'OP-12R', 'new_phone', 'imei', '35000', '39999', '18', '85171300', '1', '3', '353333333333333', '', 'Gray', '256GB', 'brand_new', '12', now()->toDateString()],
    ], 'batch-2.xlsx');

    $this->actingAs($owner)
        ->post(route('inventory.import.store'), ['file' => $secondFile])
        ->assertSessionHasErrors('import_limit');

    expect(Product::query()->where('shop_id', $shop->id)->where('sku_code', 'OP-12R')->exists())->toBeFalse();
});

test('max enterprise plan supports unlimited monthly excel imports', function () {
    $enterprisePlan = Plan::query()->where('slug', 'multi-branch-enterprise')->firstOrFail();
    $owner = User::factory()->create();
    $owner->assignRole('shop_owner');

    $shop = Shop::factory()->create([
        'owner_id' => $owner->id,
        'plan_id' => $enterprisePlan->id,
        'status' => ShopStatus::Active,
    ]);
    $shop->users()->attach($owner->id, ['role_in_shop' => 'shop_owner', 'is_default' => true]);
    $owner->forceFill(['current_shop_id' => $shop->id])->save();

    $this->actingAs($owner)
        ->get(route('inventory.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('importQuota.limit', null)
            ->where('importQuota.is_unlimited', true)
            ->where('importQuota.can_import', true)
        );

    // First import (.xlsx)
    $fileOne = makeXlsxUpload([
        ['Pixel 9', 'Google', 'GOO-PX9', 'new_phone', 'imei', '65000', '74999', '18', '85171300', '1', '2', '354444444444441', '', 'Obsidian', '256GB', 'brand_new', '12', now()->toDateString()],
    ], 'first.xlsx');

    $this->actingAs($owner)
        ->post(route('inventory.import.store'), ['file' => $fileOne])
        ->assertRedirect();

    // Second import in same month (.csv) also succeeds with unlimited quota
    $csvContent = implode("\n", [
        'product_name,brand,sku_code,category,tracking_type,purchase_price,selling_price,gst_rate,stock_quantity,imei_1',
        'Pixel 9,Google,GOO-PX9,new_phone,imei,65000,74999,18,1,354444444444442',
        'Tempered Glass,Generic,GEN-TG-01,accessory,sku,80,299,18,40,',
    ]);
    $csvFile = UploadedFile::fake()->createWithContent('second.csv', $csvContent);

    $this->actingAs($owner)
        ->post(route('inventory.import.store'), ['file' => $csvFile])
        ->assertRedirect();

    $pixel = Product::query()->where('shop_id', $shop->id)->where('sku_code', 'GOO-PX9')->firstOrFail();

    expect(InventoryImport::query()->where('shop_id', $shop->id)->count())->toBe(2)
        ->and($pixel->stock_quantity)->toBe(2)
        ->and(Product::query()->where('shop_id', $shop->id)->where('sku_code', 'GEN-TG-01')->firstOrFail()->stock_quantity)->toBe(40);
});
