<?php

namespace App\Services;

use App\Enums\ImeiCondition;
use App\Enums\ImeiStatus;
use App\Enums\ProductCategory;
use App\Enums\TrackingType;
use App\Models\InventoryImport;
use App\Models\Product;
use App\Models\ProductImeiUnit;
use App\Models\Shop;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InventoryImportService
{
    public function __construct(public ExcelSpreadsheetService $spreadsheetService) {}

    /**
     * Compute monthly Excel import quota status for the active shop's plan.
     *
     * @return array{
     *     plan_name: string,
     *     limit: int|null,
     *     used: int,
     *     remaining: int|null,
     *     is_unlimited: bool,
     *     can_import: bool,
     *     resets_at: string
     * }
     */
    public function getQuotaSummary(Shop $shop): array
    {
        $shop->loadMissing('plan');
        $limit = $shop->plan->monthly_import_limit;

        $used = InventoryImport::query()
            ->where('shop_id', $shop->id)
            ->where('status', 'completed')
            ->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])
            ->count();

        $isUnlimited = $limit === null;

        return [
            'plan_name' => $shop->plan->name,
            'limit' => $limit,
            'used' => $used,
            'remaining' => $isUnlimited ? null : max(0, $limit - $used),
            'is_unlimited' => $isUnlimited,
            'can_import' => $isUnlimited || $used < $limit,
            'resets_at' => now()->endOfMonth()->addDay()->startOfDay()->toFormattedDateString(),
        ];
    }

    /**
     * Build downloadable Excel template binary (.xlsx).
     */
    public function buildTemplateXlsx(): string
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

        $sampleRows = [
            [
                'iPhone 15 Pro',
                'Apple',
                'APL-IP15P-256',
                'new_phone',
                'imei',
                '105000',
                '124900',
                '18',
                '85171300',
                '1',
                '3',
                '351234567890123',
                '',
                'Natural Titanium',
                '8GB / 256GB',
                'brand_new',
                '12',
                now()->toDateString(),
            ],
            [
                'iPhone 15 Pro',
                'Apple',
                'APL-IP15P-256',
                'new_phone',
                'imei',
                '105000',
                '124900',
                '18',
                '85171300',
                '1',
                '3',
                '351234567890124',
                '',
                'Black Titanium',
                '8GB / 256GB',
                'brand_new',
                '12',
                now()->toDateString(),
            ],
            [
                '20W USB-C Fast Adapter',
                'Apple',
                'APL-20W-ADPT',
                'accessory',
                'sku',
                '950',
                '1900',
                '18',
                '85044090',
                '25',
                '5',
                '',
                '',
                'White',
                '',
                'brand_new',
                '6',
                now()->toDateString(),
            ],
        ];

        return $this->spreadsheetService->generateXlsxBinary($headers, $sampleRows);
    }

    /**
     * Validate quota, parse spreadsheet rows, and import catalog products + IMEIs atomically.
     */
    public function importFromFile(
        Shop $shop,
        User $user,
        UploadedFile $file,
        ?int $supplierId = null,
    ): InventoryImport {
        $quota = $this->getQuotaSummary($shop);

        if (! $quota['can_import']) {
            $limitText = $quota['limit'] ?? 1;
            throw ValidationException::withMessages([
                'import_limit' => "Monthly import limit reached ({$quota['used']}/{$limitText} used on {$quota['plan_name']}). Resets on {$quota['resets_at']} or upgrade to Multi-Branch Enterprise for unlimited Excel imports.",
            ]);
        }

        $extension = $file->getClientOriginalExtension() ?: ($file->extension() ?: 'xlsx');
        $rows = $this->spreadsheetService->readRows($file->getRealPath(), $extension);

        $normalizedRows = $this->validateRows($shop, $rows);

        return DB::transaction(function () use ($shop, $user, $file, $supplierId, $normalizedRows): InventoryImport {
            $productsCreated = 0;
            $imeiUnitsImported = 0;
            $skuUnitsImported = 0;
            /** @var array<string, Product> $touchedImeiProducts */
            $touchedImeiProducts = [];

            foreach ($normalizedRows as $row) {
                $existingProduct = Product::query()
                    ->where('shop_id', $shop->id)
                    ->where('sku_code', $row['sku_code'])
                    ->first();

                if ($existingProduct === null) {
                    $existingProduct = Product::query()->create([
                        'shop_id' => $shop->id,
                        'name' => $row['product_name'],
                        'brand' => $row['brand'],
                        'category' => $row['category']->value,
                        'tracking_type' => $row['tracking_type']->value,
                        'sku_code' => $row['sku_code'],
                        'hsn_code' => $row['hsn_code'],
                        'gst_rate' => $row['gst_rate'],
                        'purchase_price' => $row['purchase_price'],
                        'selling_price' => $row['selling_price'],
                        'min_stock_alert' => $row['min_stock_alert'],
                        'stock_quantity' => 0,
                        'is_active' => true,
                    ]);
                    $productsCreated++;
                }

                if ($row['tracking_type'] === TrackingType::Imei) {
                    ProductImeiUnit::query()->create([
                        'shop_id' => $shop->id,
                        'product_id' => $existingProduct->id,
                        'supplier_id' => $supplierId,
                        'imei_1' => $row['imei_1'],
                        'imei_2' => $row['imei_2'],
                        'color' => $row['color'],
                        'ram_storage' => $row['ram_storage'],
                        'condition' => $row['condition']->value,
                        'purchase_price' => $row['purchase_price'],
                        'selling_price' => $row['selling_price'],
                        'warranty_months' => $row['warranty_months'],
                        'status' => ImeiStatus::InStock->value,
                        'purchased_at' => $row['purchased_at'],
                    ]);

                    $imeiUnitsImported++;
                    $touchedImeiProducts[$existingProduct->sku_code] = $existingProduct;
                } else {
                    if ($row['stock_quantity'] > 0) {
                        $existingProduct->increment('stock_quantity', $row['stock_quantity']);
                        $skuUnitsImported += $row['stock_quantity'];
                    }
                }
            }

            foreach ($touchedImeiProducts as $product) {
                $product->syncImeiStockQuantity();
            }

            return InventoryImport::query()->create([
                'shop_id' => $shop->id,
                'user_id' => $user->id,
                'file_name' => $file->getClientOriginalName() ?: 'inventory-import.xlsx',
                'products_created' => $productsCreated,
                'imei_units_imported' => $imeiUnitsImported,
                'sku_units_imported' => $skuUnitsImported,
                'rows_processed' => count($normalizedRows),
                'status' => 'completed',
            ]);
        });
    }

    /**
     * Validate every spreadsheet row before starting DB writes so failed imports never consume quota.
     *
     * @param  array<int, array<string, string>>  $rows
     * @return array<int, array{
     *     product_name: string,
     *     brand: string,
     *     sku_code: string,
     *     category: ProductCategory,
     *     tracking_type: TrackingType,
     *     purchase_price: float,
     *     selling_price: float,
     *     gst_rate: float,
     *     hsn_code: string|null,
     *     stock_quantity: int,
     *     min_stock_alert: int,
     *     imei_1: string,
     *     imei_2: string|null,
     *     color: string|null,
     *     ram_storage: string|null,
     *     condition: ImeiCondition,
     *     warranty_months: int,
     *     purchased_at: string
     * }>
     */
    private function validateRows(Shop $shop, array $rows): array
    {
        $errors = [];
        $normalized = [];
        $seenImeis = [];
        $skuTrackingInBatch = [];

        $existingSkus = Product::query()
            ->where('shop_id', $shop->id)
            ->pluck('tracking_type', 'sku_code')
            ->all();

        foreach ($rows as $row) {
            $rowNum = $row['__row'] ?? '?';
            $productName = trim($row['product_name'] ?? $row['name'] ?? '');
            $brand = trim($row['brand'] ?? '');
            $skuCode = strtoupper(trim($row['sku_code'] ?? $row['sku'] ?? ''));
            $categoryRaw = strtolower(trim($row['category'] ?? 'new_phone'));
            $trackingRaw = strtolower(trim($row['tracking_type'] ?? 'imei'));

            if ($productName === '') {
                $errors[] = "Row {$rowNum}: product_name is required.";

                continue;
            }

            if ($brand === '') {
                $errors[] = "Row {$rowNum}: brand is required.";

                continue;
            }

            if ($skuCode === '') {
                $errors[] = "Row {$rowNum}: sku_code is required.";

                continue;
            }

            $category = ProductCategory::tryFrom($categoryRaw);
            if ($category === null) {
                $errors[] = "Row {$rowNum}: invalid category '{$categoryRaw}'. Use new_phone, used_phone, accessory, or spare_part.";

                continue;
            }

            $trackingType = TrackingType::tryFrom($trackingRaw);
            if ($trackingType === null) {
                $errors[] = "Row {$rowNum}: invalid tracking_type '{$trackingRaw}'. Use imei or sku.";

                continue;
            }

            $existingTracking = $existingSkus[$skuCode] ?? null;
            if ($existingTracking instanceof TrackingType && $existingTracking !== $trackingType) {
                $errors[] = "Row {$rowNum}: SKU {$skuCode} already exists with tracking type '{$existingTracking->value}'.";

                continue;
            }

            if (isset($skuTrackingInBatch[$skuCode]) && $skuTrackingInBatch[$skuCode] !== $trackingType->value) {
                $errors[] = "Row {$rowNum}: conflicting tracking_type for SKU {$skuCode} inside spreadsheet.";

                continue;
            }
            $skuTrackingInBatch[$skuCode] = $trackingType->value;

            $purchasePriceRaw = $row['purchase_price'] ?? '0';
            $sellingPriceRaw = $row['selling_price'] ?? '0';
            if (! is_numeric($purchasePriceRaw) || (float) $purchasePriceRaw < 0) {
                $errors[] = "Row {$rowNum}: purchase_price must be a non-negative number.";

                continue;
            }
            if (! is_numeric($sellingPriceRaw) || (float) $sellingPriceRaw < 0) {
                $errors[] = "Row {$rowNum}: selling_price must be a non-negative number.";

                continue;
            }

            $gstRateRaw = $row['gst_rate'] ?? '18';
            $gstRate = is_numeric($gstRateRaw) ? (float) $gstRateRaw : 18.0;
            if ($gstRate < 0 || $gstRate > 28) {
                $errors[] = "Row {$rowNum}: gst_rate must be between 0 and 28.";

                continue;
            }

            $imei1 = preg_replace('/\D/', '', $row['imei_1'] ?? '') ?? '';
            $imei2Raw = preg_replace('/\D/', '', $row['imei_2'] ?? '') ?? '';
            $imei2 = $imei2Raw !== '' ? $imei2Raw : null;

            if ($trackingType === TrackingType::Imei) {
                if (strlen($imei1) !== 15) {
                    $errors[] = "Row {$rowNum}: imei_1 must be exactly 15 digits for IMEI-tracked items.";

                    continue;
                }

                if ($imei2 !== null && strlen($imei2) !== 15) {
                    $errors[] = "Row {$rowNum}: imei_2 must be 15 digits when provided.";

                    continue;
                }

                if (isset($seenImeis[$imei1])) {
                    $errors[] = "Row {$rowNum}: duplicate imei_1 ({$imei1}) inside file (first seen at row {$seenImeis[$imei1]}).";

                    continue;
                }
                $seenImeis[$imei1] = $rowNum;
            }

            $conditionRaw = strtolower(trim($row['condition'] ?? 'brand_new'));
            $condition = ImeiCondition::tryFrom($conditionRaw !== '' ? $conditionRaw : 'brand_new');
            if ($condition === null) {
                $errors[] = "Row {$rowNum}: invalid condition '{$conditionRaw}'.";

                continue;
            }

            $purchasedAt = $this->parseDateValue($row['purchased_at'] ?? '');
            if ($purchasedAt === null) {
                $errors[] = "Row {$rowNum}: invalid purchased_at date format.";

                continue;
            }

            $normalized[] = [
                'product_name' => $productName,
                'brand' => $brand,
                'sku_code' => $skuCode,
                'category' => $category,
                'tracking_type' => $trackingType,
                'purchase_price' => (float) $purchasePriceRaw,
                'selling_price' => (float) $sellingPriceRaw,
                'gst_rate' => $gstRate,
                'hsn_code' => trim($row['hsn_code'] ?? '') !== '' ? trim($row['hsn_code']) : null,
                'stock_quantity' => max(0, (int) ($row['stock_quantity'] ?? 0)),
                'min_stock_alert' => max(0, (int) (($row['min_stock_alert'] ?? '') !== '' ? $row['min_stock_alert'] : 3)),
                'imei_1' => $imei1,
                'imei_2' => $imei2,
                'color' => trim($row['color'] ?? '') !== '' ? trim($row['color']) : null,
                'ram_storage' => trim($row['ram_storage'] ?? '') !== '' ? trim($row['ram_storage']) : null,
                'condition' => $condition,
                'warranty_months' => max(0, (int) (($row['warranty_months'] ?? '') !== '' ? $row['warranty_months'] : 12)),
                'purchased_at' => $purchasedAt,
            ];
        }

        if ($seenImeis !== []) {
            $conflicts = ProductImeiUnit::query()
                ->whereIn('imei_1', array_keys($seenImeis))
                ->pluck('imei_1')
                ->all();

            foreach ($conflicts as $existingImei) {
                $rowNum = $seenImeis[$existingImei] ?? '?';
                $errors[] = "Row {$rowNum}: IMEI {$existingImei} already exists in stock.";
            }
        }

        if ($errors !== []) {
            throw ValidationException::withMessages([
                'file' => implode(' ', array_slice($errors, 0, 5)),
            ]);
        }

        return $normalized;
    }

    private function parseDateValue(string $rawDate): ?string
    {
        $trimmed = trim($rawDate);
        if ($trimmed === '') {
            return now()->toDateString();
        }

        // Handle numeric Excel serial dates (days since 1899-12-30)
        if (is_numeric($trimmed)) {
            $serial = (int) floor((float) $trimmed);
            if ($serial >= 25569 && $serial <= 90000) {
                return Carbon::createFromTimestamp(($serial - 25569) * 86400)->toDateString();
            }
        }

        try {
            return Carbon::parse($trimmed)->toDateString();
        } catch (\Throwable) {
            return null;
        }
    }
}
