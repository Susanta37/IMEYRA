<?php

namespace App\Services;

use App\Enums\ImeiCondition;
use App\Enums\ImeiStatus;
use App\Enums\ProductCategory;
use App\Enums\ShopStatus;
use App\Enums\StockMovementType;
use App\Enums\StockTransferStatus;
use App\Enums\TrackingType;
use App\Models\Product;
use App\Models\ProductImeiUnit;
use App\Models\Shop;
use App\Models\StockMovement;
use App\Models\StockTransfer;
use App\Models\StockTransferItem;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InventoryService
{
    /**
     * Build dashboard KPIs, branch breakdown, low/dead-stock alerts, and recent stock movements.
     *
     * @return array<string, mixed>
     */
    public function getDashboardSummary(User $user, Shop $activeShop, bool $allBranches = false): array
    {
        $accessibleShops = $user->shops()
            ->where('shops.status', ShopStatus::Active)
            ->get(['shops.id', 'shops.name', 'shops.city']);

        $isAllBranches = $allBranches && $accessibleShops->count() > 1;
        $scopedShopIds = $isAllBranches
            ? $accessibleShops->pluck('id')->all()
            : [$activeShop->id];

        $imeiStockValue = (float) ProductImeiUnit::query()
            ->whereIn('shop_id', $scopedShopIds)
            ->where('status', ImeiStatus::InStock)
            ->sum('purchase_price');

        $skuStockValue = (float) Product::query()
            ->whereIn('shop_id', $scopedShopIds)
            ->where('tracking_type', TrackingType::Sku)
            ->where('is_active', true)
            ->selectRaw('COALESCE(SUM(stock_quantity * purchase_price), 0) as total_value')
            ->value('total_value');

        $totalStockValue = round($imeiStockValue + $skuStockValue, 2);

        $activeImeiCount = ProductImeiUnit::query()
            ->whereIn('shop_id', $scopedShopIds)
            ->where('status', ImeiStatus::InStock)
            ->count();

        $lowStockProductsQuery = Product::query()
            ->with('shop:id,name')
            ->whereIn('shop_id', $scopedShopIds)
            ->where('is_active', true)
            ->whereColumn('stock_quantity', '<=', 'min_stock_alert');

        $lowStockCount = (clone $lowStockProductsQuery)->count();

        $lowStockItems = (clone $lowStockProductsQuery)
            ->orderBy('stock_quantity')
            ->limit(6)
            ->get()
            ->map(fn (Product $product): array => [
                'id' => $product->id,
                'name' => $product->name,
                'brand' => $product->brand,
                'category' => $product->category->value,
                'category_label' => $product->category->label(),
                'tracking_type' => $product->tracking_type->value,
                'stock_quantity' => $product->stock_quantity,
                'min_stock_alert' => $product->min_stock_alert,
                'shop_name' => $product->shop->name,
            ])
            ->values()
            ->all();

        $deadStockCutoff = now()->subDays(45)->toDateString();

        $deadStockQuery = ProductImeiUnit::query()
            ->with(['product:id,name,brand', 'shop:id,name'])
            ->whereIn('shop_id', $scopedShopIds)
            ->where('status', ImeiStatus::InStock)
            ->whereDate('purchased_at', '<', $deadStockCutoff);

        $deadStockCount = (clone $deadStockQuery)->count();

        $deadStockItems = (clone $deadStockQuery)
            ->orderBy('purchased_at')
            ->limit(6)
            ->get()
            ->map(fn (ProductImeiUnit $unit): array => [
                'id' => $unit->id,
                'imei_1' => $unit->imei_1,
                'product_name' => $unit->product->name,
                'brand' => $unit->product->brand,
                'color' => $unit->color,
                'ram_storage' => $unit->ram_storage,
                'age_days' => (int) $unit->purchased_at->diffInDays(now()),
                'selling_price' => (float) $unit->selling_price,
                'shop_name' => $unit->shop->name,
            ])
            ->values()
            ->all();

        $recentIntakes = ProductImeiUnit::query()
            ->with(['product:id,name,brand', 'shop:id,name'])
            ->whereIn('shop_id', $scopedShopIds)
            ->latest()
            ->limit(6)
            ->get()
            ->map(fn (ProductImeiUnit $unit): array => [
                'id' => "imei-{$unit->id}",
                'type' => 'stock_in',
                'title' => "{$unit->product->name} ({$unit->imei_1})",
                'subtitle' => trim(($unit->ram_storage ?? '').' · '.($unit->color ?? ''), ' ·'),
                'branch' => $unit->shop->name,
                'status' => $unit->status->label(),
                'status_key' => $unit->status->value,
                'quantity' => '+1 IMEI',
                'timestamp' => $unit->created_at?->toIso8601String() ?? now()->toIso8601String(),
                'time_label' => $unit->created_at?->diffForHumans() ?? 'Recently',
            ]);

        $recentTransfers = StockTransfer::query()
            ->with(['fromShop:id,name', 'toShop:id,name', 'items.product:id,name'])
            ->where(function (Builder $query) use ($scopedShopIds): void {
                $query->whereIn('from_shop_id', $scopedShopIds)
                    ->orWhereIn('to_shop_id', $scopedShopIds);
            })
            ->latest()
            ->limit(6)
            ->get()
            ->map(function (StockTransfer $transfer): array {
                $firstProduct = $transfer->items->first()?->product->name ?? 'Inventory Transfer';
                $totalQty = $transfer->items->sum('quantity');

                return [
                    'id' => "transfer-{$transfer->id}",
                    'type' => 'transfer',
                    'title' => "{$transfer->fromShop->name} → {$transfer->toShop->name}",
                    'subtitle' => $transfer->items->count() > 1
                        ? "{$firstProduct} +".($transfer->items->count() - 1).' more'
                        : $firstProduct,
                    'branch' => $transfer->toShop->name,
                    'status' => $transfer->status->label(),
                    'status_key' => $transfer->status->value,
                    'quantity' => "{$totalQty} unit(s)",
                    'timestamp' => $transfer->created_at?->toIso8601String() ?? now()->toIso8601String(),
                    'time_label' => $transfer->created_at?->diffForHumans() ?? 'Recently',
                ];
            });

        $recentMovements = $recentIntakes
            ->concat($recentTransfers)
            ->sortByDesc('timestamp')
            ->take(8)
            ->values()
            ->all();

        $pendingIncomingTransfers = StockTransfer::query()
            ->where('to_shop_id', $activeShop->id)
            ->where('status', StockTransferStatus::InTransit)
            ->count();

        $categoryDistribution = Product::query()
            ->whereIn('shop_id', $scopedShopIds)
            ->where('is_active', true)
            ->selectRaw('category, COALESCE(SUM(stock_quantity), 0) as units')
            ->groupBy('category')
            ->pluck('units', 'category')
            ->all();

        return [
            'allBranches' => $isAllBranches,
            'canViewAllBranches' => $accessibleShops->count() > 1,
            'kpis' => [
                'total_stock_value' => $totalStockValue,
                'active_imei_count' => $activeImeiCount,
                'low_stock_count' => $lowStockCount,
                'dead_stock_count' => $deadStockCount,
                'pending_incoming_transfers' => $pendingIncomingTransfers,
            ],
            'categoryBreakdown' => [
                'new_phone' => (int) ($categoryDistribution[ProductCategory::NewPhone->value] ?? 0),
                'used_phone' => (int) ($categoryDistribution[ProductCategory::UsedPhone->value] ?? 0),
                'accessory' => (int) ($categoryDistribution[ProductCategory::Accessory->value] ?? 0),
                'spare_part' => (int) ($categoryDistribution[ProductCategory::SparePart->value] ?? 0),
            ],
            'lowStockItems' => $lowStockItems,
            'deadStockItems' => $deadStockItems,
            'recentMovements' => $recentMovements,
        ];
    }

    /**
     * Create a new catalog product and optionally batch-insert serialized IMEI units.
     *
     * @param  array<string, mixed>  $validated
     */
    public function createProductWithOptionalImeis(Shop $shop, array $validated, ?int $userId = null): Product
    {
        return DB::transaction(function () use ($shop, $validated, $userId): Product {
            $trackingType = TrackingType::from((string) $validated['tracking_type']);
            $imeiUnits = is_array($validated['imei_units'] ?? null) ? $validated['imei_units'] : [];
            $supplierId = ! empty($validated['supplier_id']) ? (int) $validated['supplier_id'] : null;
            $invoiceNo = ! empty($validated['purchase_invoice_no']) ? trim((string) $validated['purchase_invoice_no']) : null;
            $skuQuantity = $trackingType === TrackingType::Sku ? (int) ($validated['stock_quantity'] ?? 0) : 0;

            $product = Product::query()->create([
                'shop_id' => $shop->id,
                'name' => $validated['name'],
                'brand' => $validated['brand'],
                'model_number' => $validated['model_number'] ?? null,
                'category' => $validated['category'],
                'tracking_type' => $trackingType->value,
                'sku_code' => strtoupper((string) $validated['sku_code']),
                'hsn_code' => $validated['hsn_code'] ?? null,
                'gst_rate' => $validated['gst_rate'] ?? 18.00,
                'purchase_price' => $validated['purchase_price'],
                'selling_price' => $validated['selling_price'],
                'min_stock_alert' => (int) ($validated['min_stock_alert'] ?? 3),
                'stock_quantity' => $skuQuantity,
                'is_active' => true,
            ]);

            if ($trackingType === TrackingType::Imei && $imeiUnits !== []) {
                $this->insertImeiBatch($shop, $product, $imeiUnits, $supplierId, $invoiceNo);
                $product->syncImeiStockQuantity();

                StockMovement::query()->create([
                    'shop_id' => $shop->id,
                    'product_id' => $product->id,
                    'supplier_id' => $supplierId,
                    'user_id' => $userId ?? $shop->owner_id,
                    'type' => StockMovementType::StockIn->value,
                    'quantity' => count($imeiUnits),
                    'unit_cost' => $product->purchase_price,
                    'purchase_invoice_no' => $invoiceNo,
                    'notes' => 'Opening IMEI batch',
                ]);
            } elseif ($trackingType === TrackingType::Sku && $skuQuantity > 0) {
                StockMovement::query()->create([
                    'shop_id' => $shop->id,
                    'product_id' => $product->id,
                    'supplier_id' => $supplierId,
                    'user_id' => $userId ?? $shop->owner_id,
                    'type' => StockMovementType::StockIn->value,
                    'quantity' => $skuQuantity,
                    'unit_cost' => $product->purchase_price,
                    'purchase_invoice_no' => $invoiceNo,
                    'notes' => 'Opening SKU stock',
                ]);
            }

            return $product->fresh() ?? $product;
        });
    }

    /**
     * Add IMEI units or bulk SKU stock to an existing catalog product.
     *
     * @param  array<string, mixed>  $validated
     */
    public function addStock(Product $product, array $validated, ?int $userId = null): Product
    {
        return DB::transaction(function () use ($product, $validated, $userId): Product {
            $shop = $product->shop;
            $supplierId = ! empty($validated['supplier_id']) ? (int) $validated['supplier_id'] : null;
            $invoiceNo = ! empty($validated['purchase_invoice_no']) ? trim((string) $validated['purchase_invoice_no']) : null;

            if ($product->tracking_type === TrackingType::Imei) {
                $imeiUnits = is_array($validated['imei_units'] ?? null) ? $validated['imei_units'] : [];
                if ($imeiUnits === []) {
                    throw ValidationException::withMessages([
                        'imei_units' => 'Please enter at least one valid 15-digit IMEI number.',
                    ]);
                }

                $this->insertImeiBatch($shop, $product, $imeiUnits, $supplierId, $invoiceNo);
                $product->syncImeiStockQuantity();

                StockMovement::query()->create([
                    'shop_id' => $shop->id,
                    'product_id' => $product->id,
                    'supplier_id' => $supplierId,
                    'user_id' => $userId ?? $shop->owner_id,
                    'type' => StockMovementType::StockIn->value,
                    'quantity' => count($imeiUnits),
                    'unit_cost' => $product->purchase_price,
                    'purchase_invoice_no' => $invoiceNo,
                    'notes' => 'Added IMEI stock batch',
                ]);
            } else {
                $qty = (int) ($validated['quantity'] ?? 0);
                if ($qty < 1) {
                    throw ValidationException::withMessages([
                        'quantity' => 'Quantity must be at least 1 unit.',
                    ]);
                }

                $product->increment('stock_quantity', $qty);

                StockMovement::query()->create([
                    'shop_id' => $shop->id,
                    'product_id' => $product->id,
                    'supplier_id' => $supplierId,
                    'user_id' => $userId ?? $shop->owner_id,
                    'type' => StockMovementType::StockIn->value,
                    'quantity' => $qty,
                    'unit_cost' => $product->purchase_price,
                    'purchase_invoice_no' => $invoiceNo,
                    'notes' => 'Added bulk SKU stock',
                ]);
            }

            return $product->fresh() ?? $product;
        });
    }

    /**
     * Inspect the complete lifecycle of an IMEI unit authorized for the user's shops.
     *
     * @return array<string, mixed>|null
     */
    public function lookupImei(User $user, string $imei): ?array
    {
        $accessibleShopIds = $user->shops()->pluck('shops.id')->all();

        /** @var ProductImeiUnit|null $unit */
        $unit = ProductImeiUnit::query()
            ->with(['product', 'shop:id,name,city', 'supplier:id,name,company_name,phone'])
            ->where(function (Builder $query) use ($imei): void {
                $query->where('imei_1', $imei)->orWhere('imei_2', $imei);
            })
            ->whereIn('shop_id', $accessibleShopIds)
            ->first();

        if ($unit === null) {
            return null;
        }

        $transferHistory = StockTransferItem::query()
            ->with([
                'stockTransfer.fromShop:id,name',
                'stockTransfer.toShop:id,name',
                'stockTransfer.initiator:id,name',
                'stockTransfer.receiver:id,name',
            ])
            ->where('product_imei_unit_id', $unit->id)
            ->latest()
            ->get()
            ->map(fn (StockTransferItem $item): array => [
                'id' => $item->stock_transfer_id,
                'from_shop' => $item->stockTransfer->fromShop->name,
                'to_shop' => $item->stockTransfer->toShop->name,
                'status' => $item->stockTransfer->status->label(),
                'initiated_by' => $item->stockTransfer->initiator->name,
                'received_by' => $item->stockTransfer->receiver?->name,
                'date' => $item->stockTransfer->created_at?->toFormattedDateString(),
            ])
            ->values()
            ->all();

        $ageDays = (int) $unit->purchased_at->diffInDays(now());

        return [
            'id' => $unit->id,
            'imei_1' => $unit->imei_1,
            'imei_2' => $unit->imei_2,
            'serial_number' => $unit->serial_number,
            'color' => $unit->color,
            'ram_storage' => $unit->ram_storage,
            'condition' => $unit->condition->value,
            'condition_label' => $unit->condition->label(),
            'status' => $unit->status->value,
            'status_label' => $unit->status->label(),
            'purchase_price' => (float) $unit->purchase_price,
            'selling_price' => (float) $unit->selling_price,
            'warranty_months' => $unit->warranty_months,
            'purchased_at' => $unit->purchased_at->toFormattedDateString(),
            'age_days' => $ageDays,
            'is_dead_stock' => $unit->status === ImeiStatus::InStock && $ageDays > 45,
            'product' => [
                'id' => $unit->product->id,
                'name' => $unit->product->name,
                'brand' => $unit->product->brand,
                'sku_code' => $unit->product->sku_code,
                'category_label' => $unit->product->category->label(),
            ],
            'current_branch' => [
                'id' => $unit->shop->id,
                'name' => $unit->shop->name,
                'city' => $unit->shop->city,
            ],
            'supplier' => $unit->supplier ? [
                'id' => $unit->supplier->id,
                'name' => $unit->supplier->name,
                'company_name' => $unit->supplier->company_name,
                'phone' => $unit->supplier->phone,
            ] : null,
            'transfers' => $transferHistory,
        ];
    }

    /**
     * Dispatch stock transfer (IMEI units or SKU quantities) from current branch to another owned branch.
     *
     * @param  array<string, mixed>  $validated
     */
    public function createTransfer(Shop $fromShop, Shop $toShop, User $initiator, array $validated): StockTransfer
    {
        if ($fromShop->id === $toShop->id) {
            throw ValidationException::withMessages([
                'to_shop_id' => 'Destination branch must be different from the active branch.',
            ]);
        }

        return DB::transaction(function () use ($fromShop, $toShop, $initiator, $validated): StockTransfer {
            $imeiUnitIds = is_array($validated['imei_unit_ids'] ?? null)
                ? array_values(array_unique(array_map('intval', $validated['imei_unit_ids'])))
                : [];
            $skuItems = is_array($validated['sku_items'] ?? null) ? $validated['sku_items'] : [];

            if ($imeiUnitIds === [] && $skuItems === []) {
                throw ValidationException::withMessages([
                    'imei_unit_ids' => 'Select at least one IMEI unit or SKU item to transfer.',
                ]);
            }

            $transfer = StockTransfer::query()->create([
                'from_shop_id' => $fromShop->id,
                'to_shop_id' => $toShop->id,
                'initiated_by' => $initiator->id,
                'status' => StockTransferStatus::InTransit,
                'notes' => $validated['notes'] ?? null,
            ]);

            $affectedProducts = [];

            if ($imeiUnitIds !== []) {
                $units = ProductImeiUnit::query()
                    ->whereIn('id', $imeiUnitIds)
                    ->where('shop_id', $fromShop->id)
                    ->where('status', ImeiStatus::InStock)
                    ->lockForUpdate()
                    ->get();

                if ($units->count() !== count($imeiUnitIds)) {
                    throw ValidationException::withMessages([
                        'imei_unit_ids' => 'One or more selected IMEI units are no longer available in this branch.',
                    ]);
                }

                foreach ($units as $unit) {
                    $unit->forceFill(['status' => ImeiStatus::InTransfer])->save();

                    StockTransferItem::query()->create([
                        'stock_transfer_id' => $transfer->id,
                        'product_id' => $unit->product_id,
                        'product_imei_unit_id' => $unit->id,
                        'quantity' => 1,
                    ]);

                    $affectedProducts[$unit->product_id] = true;
                }

                foreach (array_keys($affectedProducts) as $productId) {
                    Product::query()->find($productId)?->syncImeiStockQuantity();
                }
            }

            foreach ($skuItems as $line) {
                $productId = (int) $line['product_id'];
                $qty = (int) $line['quantity'];

                /** @var Product|null $product */
                $product = Product::query()
                    ->where('id', $productId)
                    ->where('shop_id', $fromShop->id)
                    ->where('tracking_type', TrackingType::Sku)
                    ->lockForUpdate()
                    ->first();

                if ($product === null || $product->stock_quantity < $qty) {
                    throw ValidationException::withMessages([
                        'sku_items' => 'Insufficient bulk SKU stock in the source branch.',
                    ]);
                }

                $product->decrement('stock_quantity', $qty);

                StockTransferItem::query()->create([
                    'stock_transfer_id' => $transfer->id,
                    'product_id' => $product->id,
                    'product_imei_unit_id' => null,
                    'quantity' => $qty,
                ]);
            }

            return $transfer->fresh(['fromShop', 'toShop', 'items.product', 'items.imeiUnit']) ?? $transfer;
        });
    }

    /**
     * Confirm delivery of an in-transit transfer at the destination branch and sync inventory ownership.
     */
    public function receiveTransfer(StockTransfer $transfer, User $receiver): StockTransfer
    {
        if ($transfer->status !== StockTransferStatus::InTransit) {
            throw ValidationException::withMessages([
                'transfer' => 'Only in-transit stock transfers can be marked as received.',
            ]);
        }

        return DB::transaction(function () use ($transfer, $receiver): StockTransfer {
            $transfer->load(['items.product', 'items.imeiUnit', 'toShop']);
            $destinationShop = $transfer->toShop;
            $productsToSync = [];

            foreach ($transfer->items as $item) {
                $sourceProduct = $item->product;

                $destinationProduct = Product::query()->firstOrCreate(
                    [
                        'shop_id' => $destinationShop->id,
                        'sku_code' => $sourceProduct->sku_code,
                    ],
                    [
                        'name' => $sourceProduct->name,
                        'brand' => $sourceProduct->brand,
                        'model_number' => $sourceProduct->model_number,
                        'category' => $sourceProduct->category->value,
                        'tracking_type' => $sourceProduct->tracking_type->value,
                        'hsn_code' => $sourceProduct->hsn_code,
                        'gst_rate' => $sourceProduct->gst_rate,
                        'purchase_price' => $sourceProduct->purchase_price,
                        'selling_price' => $sourceProduct->selling_price,
                        'min_stock_alert' => $sourceProduct->min_stock_alert,
                        'stock_quantity' => 0,
                        'is_active' => true,
                    ],
                );

                if ($item->imeiUnit !== null) {
                    $item->imeiUnit->forceFill([
                        'shop_id' => $destinationShop->id,
                        'product_id' => $destinationProduct->id,
                        'status' => ImeiStatus::InStock,
                    ])->save();

                    $productsToSync[$sourceProduct->id] = $sourceProduct;
                    $productsToSync[$destinationProduct->id] = $destinationProduct;
                } else {
                    $destinationProduct->increment('stock_quantity', $item->quantity);
                }
            }

            foreach ($productsToSync as $productToSync) {
                $productToSync->syncImeiStockQuantity();
            }

            $transfer->forceFill([
                'status' => StockTransferStatus::Received,
                'received_by' => $receiver->id,
            ])->save();

            return $transfer->fresh(['fromShop', 'toShop', 'items.product', 'items.imeiUnit']) ?? $transfer;
        });
    }

    /**
     * Batch-insert serialized IMEI units for a product inside an active DB transaction.
     *
     * @param  array<int, array<string, mixed>>  $imeiUnits
     */
    private function insertImeiBatch(
        Shop $shop,
        Product $product,
        array $imeiUnits,
        mixed $supplierId,
        ?string $purchaseInvoiceNo = null,
    ): void {
        foreach ($imeiUnits as $unit) {
            ProductImeiUnit::query()->create([
                'shop_id' => $shop->id,
                'product_id' => $product->id,
                'supplier_id' => $unit['supplier_id'] ?? ($supplierId !== null ? (int) $supplierId : null),
                'purchase_invoice_no' => $unit['purchase_invoice_no'] ?? $purchaseInvoiceNo,
                'imei_1' => trim((string) $unit['imei_1']),
                'imei_2' => ! empty($unit['imei_2']) ? trim((string) $unit['imei_2']) : null,
                'serial_number' => ! empty($unit['serial_number']) ? trim((string) $unit['serial_number']) : null,
                'color' => $unit['color'] ?? null,
                'ram_storage' => $unit['ram_storage'] ?? null,
                'condition' => $unit['condition'] ?? ImeiCondition::BrandNew->value,
                'purchase_price' => $unit['purchase_price'] ?? $product->purchase_price,
                'selling_price' => $unit['selling_price'] ?? $product->selling_price,
                'warranty_months' => (int) ($unit['warranty_months'] ?? 12),
                'status' => ImeiStatus::InStock->value,
                'purchased_at' => ! empty($unit['purchased_at'])
                    ? Carbon::parse((string) $unit['purchased_at'])->toDateString()
                    : now()->toDateString(),
            ]);
        }
    }
}
