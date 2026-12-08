<?php

namespace App\Http\Controllers;

use App\Enums\ImeiStatus;
use App\Enums\ProductCategory;
use App\Enums\ShopStatus;
use App\Enums\TrackingType;
use App\Http\Requests\Inventory\AddStockRequest;
use App\Http\Requests\Inventory\StoreProductRequest;
use App\Http\Requests\Inventory\UpdateImeiUnitRequest;
use App\Http\Requests\Inventory\UpdateProductRequest;
use App\Models\InventoryImport;
use App\Models\Product;
use App\Models\ProductImeiUnit;
use App\Models\Shop;
use App\Models\Supplier;
use App\Services\InventoryImportService;
use App\Services\InventoryService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InventoryController extends Controller
{
    public function __construct(
        public InventoryService $inventoryService,
        public InventoryImportService $importService,
    ) {}

    /**
     * Display paginated inventory catalog with IMEI/SKU filters and batch inspection.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $activeShop = $user->currentShop()->with('plan')->firstOrFail();
        $search = trim($request->string('search')->toString() ?: $request->string('q')->toString());
        $category = $request->string('category')->toString();
        $brand = $request->string('brand')->toString();
        $tracking = $request->string('tracking')->toString();
        $stockStatus = $request->string('stock_status')->toString();
        $deadCutoff = now()->subDays(45)->toDateString();

        $query = Product::query()
            ->where('shop_id', $activeShop->id)
            ->with([
                'imeiUnits' => fn ($imeiQuery) => $imeiQuery
                    ->with('supplier:id,name,company_name')
                    ->orderByRaw("CASE WHEN status = 'in_stock' THEN 0 ELSE 1 END")
                    ->orderBy('purchased_at'),
            ]);

        if ($search !== '') {
            $escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $search);
            $like = "%{$escaped}%";

            $query->where(function (Builder $builder) use ($like, $search): void {
                $builder->where('name', 'like', $like)
                    ->orWhere('brand', 'like', $like)
                    ->orWhere('model_number', 'like', $like)
                    ->orWhere('sku_code', 'like', $like)
                    ->orWhereHas('imeiUnits', function (Builder $imeiQuery) use ($search): void {
                        $imeiQuery->where('imei_1', $search)
                            ->orWhere('imei_2', $search);
                    });
            });
        }

        if ($category !== '' && $category !== 'all') {
            $query->where('category', $category);
        }

        if ($brand !== '' && $brand !== 'all') {
            $query->where('brand', $brand);
        }

        if ($tracking !== '' && $tracking !== 'all') {
            $query->where('tracking_type', $tracking);
        }

        if ($stockStatus === 'low_stock') {
            $query->whereColumn('stock_quantity', '<=', 'min_stock_alert');
        } elseif ($stockStatus === 'in_stock') {
            $query->where('stock_quantity', '>', 0);
        } elseif ($stockStatus === 'dead_stock') {
            $query->whereHas('imeiUnits', function (Builder $imeiQuery) use ($deadCutoff): void {
                $imeiQuery->where('status', ImeiStatus::InStock)
                    ->whereDate('purchased_at', '<', $deadCutoff);
            });
        }

        $products = $query
            ->latest()
            ->paginate(12)
            ->withQueryString()
            ->through(function (Product $product): array {
                $imeiUnits = $product->imeiUnits->map(function (ProductImeiUnit $unit): array {
                    $ageDays = (int) $unit->purchased_at->diffInDays(now());
                    $isDeadStock = $unit->status === ImeiStatus::InStock && $ageDays > 45;

                    return [
                        'id' => $unit->id,
                        'imei_1' => $unit->imei_1,
                        'imei_2' => $unit->imei_2,
                        'serial_number' => $unit->serial_number,
                        'color' => $unit->color,
                        'ram_storage' => $unit->ram_storage,
                        'condition' => $unit->condition->value,
                        'condition_label' => $unit->condition->label(),
                        'purchase_price' => (float) $unit->purchase_price,
                        'selling_price' => (float) $unit->selling_price,
                        'warranty_months' => $unit->warranty_months,
                        'status' => $unit->status->value,
                        'status_label' => $unit->status->label(),
                        'purchased_at' => $unit->purchased_at->toDateString(),
                        'age_days' => $ageDays,
                        'is_dead_stock' => $isDeadStock,
                        'supplier_id' => $unit->supplier_id,
                        'supplier_name' => $unit->supplier?->name,
                        'supplier_company' => $unit->supplier?->company_name,
                        'purchase_invoice_no' => $unit->purchase_invoice_no,
                    ];
                })->values()->all();

                $deadUnitsCount = collect($imeiUnits)->where('is_dead_stock', true)->count();

                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'brand' => $product->brand,
                    'model_number' => $product->model_number,
                    'category' => $product->category->value,
                    'category_label' => $product->category->label(),
                    'tracking_type' => $product->tracking_type->value,
                    'sku_code' => $product->sku_code,
                    'hsn_code' => $product->hsn_code,
                    'gst_rate' => (float) $product->gst_rate,
                    'purchase_price' => (float) $product->purchase_price,
                    'selling_price' => (float) $product->selling_price,
                    'min_stock_alert' => $product->min_stock_alert,
                    'stock_quantity' => $product->stock_quantity,
                    'is_low_stock' => $product->stock_quantity <= $product->min_stock_alert,
                    'dead_units_count' => $deadUnitsCount,
                    'is_active' => $product->is_active,
                    'imei_units' => $imeiUnits,
                ];
            });

        $brands = Product::query()
            ->where('shop_id', $activeShop->id)
            ->distinct()
            ->orderBy('brand')
            ->pluck('brand')
            ->values()
            ->all();

        $suppliers = Supplier::query()
            ->where('shop_id', $activeShop->id)
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'company_name', 'phone', 'supplier_type'])
            ->map(fn (Supplier $supplier): array => [
                'id' => $supplier->id,
                'name' => $supplier->name,
                'company_name' => $supplier->company_name,
                'phone' => $supplier->phone,
                'supplier_type' => $supplier->supplier_type->value,
                'supplier_type_label' => $supplier->supplier_type->label(),
            ])
            ->values()
            ->all();

        $otherBranches = $user->shops()
            ->where('shops.status', ShopStatus::Active)
            ->where('shops.id', '!=', $activeShop->id)
            ->get(['shops.id', 'shops.name', 'shops.city'])
            ->map(fn (Shop $branch): array => [
                'id' => $branch->id,
                'name' => $branch->name,
                'city' => $branch->city,
            ])
            ->values()
            ->all();

        $categoryCountsRaw = Product::query()
            ->where('shop_id', $activeShop->id)
            ->selectRaw('category, COUNT(*) as total')
            ->groupBy('category')
            ->pluck('total', 'category')
            ->all();

        $recentImports = InventoryImport::query()
            ->with('user:id,name')
            ->where('shop_id', $activeShop->id)
            ->latest()
            ->limit(6)
            ->get()
            ->map(fn (InventoryImport $import): array => [
                'id' => $import->id,
                'file_name' => $import->file_name,
                'products_created' => $import->products_created,
                'imei_units_imported' => $import->imei_units_imported,
                'sku_units_imported' => $import->sku_units_imported,
                'rows_processed' => $import->rows_processed,
                'user_name' => $import->user->name,
                'created_at' => $import->created_at?->toFormattedDateString(),
            ])
            ->values()
            ->all();

        return Inertia::render('shop/Inventory/Index', [
            'products' => $products,
            'brands' => $brands,
            'suppliers' => $suppliers,
            'otherBranches' => $otherBranches,
            'importQuota' => $this->importService->getQuotaSummary($activeShop),
            'recentImports' => $recentImports,
            'categoryCounts' => [
                'all' => array_sum($categoryCountsRaw),
                ProductCategory::NewPhone->value => (int) ($categoryCountsRaw[ProductCategory::NewPhone->value] ?? 0),
                ProductCategory::UsedPhone->value => (int) ($categoryCountsRaw[ProductCategory::UsedPhone->value] ?? 0),
                ProductCategory::Accessory->value => (int) ($categoryCountsRaw[ProductCategory::Accessory->value] ?? 0),
                ProductCategory::SparePart->value => (int) ($categoryCountsRaw[ProductCategory::SparePart->value] ?? 0),
            ],
            'filters' => [
                'search' => $search,
                'category' => $category ?: 'all',
                'brand' => $brand ?: 'all',
                'tracking' => $tracking ?: 'all',
                'stock_status' => $stockStatus ?: 'all',
            ],
        ]);
    }

    /**
     * Create a new catalog product with optional serialized IMEI batch.
     */
    public function storeProduct(StoreProductRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $activeShop = $user->currentShop()->with('plan')->firstOrFail();
        $product = $this->inventoryService->createProductWithOptionalImeis($activeShop, $request->validated(), $user->id);

        return redirect()->back()->with('status', "Added {$product->name} ({$product->stock_quantity} in stock).");
    }

    /**
     * Add IMEI units or increment SKU quantity for an existing product.
     */
    public function addStock(AddStockRequest $request, Product $product): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);
        abort_if($product->shop_id !== $user->current_shop_id, 403);

        $updated = $this->inventoryService->addStock($product, $request->validated(), $user->id);

        return redirect()->back()->with('status', "Stock updated for {$updated->name} ({$updated->stock_quantity} in stock).");
    }

    /**
     * Update catalog product details and bulk SKU stock quantity when applicable.
     */
    public function updateProduct(UpdateProductRequest $request, Product $product): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);
        abort_if($product->shop_id !== $user->current_shop_id, 403);

        $validated = $request->validated();
        $attributes = [
            'name' => $validated['name'],
            'brand' => $validated['brand'],
            'model_number' => $validated['model_number'] ?? null,
            'category' => $validated['category'],
            'sku_code' => $validated['sku_code'],
            'hsn_code' => $validated['hsn_code'] ?? null,
            'gst_rate' => $validated['gst_rate'],
            'purchase_price' => $validated['purchase_price'],
            'selling_price' => $validated['selling_price'],
            'min_stock_alert' => $validated['min_stock_alert'],
        ];

        if ($product->tracking_type === TrackingType::Sku && array_key_exists('stock_quantity', $validated) && $validated['stock_quantity'] !== null) {
            $attributes['stock_quantity'] = (int) $validated['stock_quantity'];
        }

        $product->forceFill($attributes)->save();

        return redirect()->back()->with('status', "Updated product details for {$product->name}.");
    }

    /**
     * Update an individual serialized IMEI unit's details and re-sync branch stock count.
     */
    public function updateImeiUnit(UpdateImeiUnitRequest $request, ProductImeiUnit $imeiUnit): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);
        abort_if($imeiUnit->shop_id !== $user->current_shop_id, 403);
        abort_if(in_array($imeiUnit->status, [ImeiStatus::InTransfer, ImeiStatus::Sold], true), 422, 'Cannot edit an IMEI that is already sold or in transit.');

        $validated = $request->validated();

        $imeiUnit->forceFill([
            'imei_1' => trim((string) $validated['imei_1']),
            'imei_2' => ! empty($validated['imei_2']) ? trim((string) $validated['imei_2']) : null,
            'serial_number' => ! empty($validated['serial_number']) ? trim((string) $validated['serial_number']) : null,
            'color' => $validated['color'] ?? null,
            'ram_storage' => $validated['ram_storage'] ?? null,
            'condition' => $validated['condition'],
            'purchase_price' => $validated['purchase_price'],
            'selling_price' => $validated['selling_price'],
            'warranty_months' => (int) $validated['warranty_months'],
            'purchased_at' => $validated['purchased_at'],
            'supplier_id' => ! empty($validated['supplier_id']) ? (int) $validated['supplier_id'] : null,
            'purchase_invoice_no' => ! empty($validated['purchase_invoice_no']) ? trim((string) $validated['purchase_invoice_no']) : null,
            'status' => $validated['status'],
        ])->save();

        $imeiUnit->product->syncImeiStockQuantity();

        return redirect()->back()->with('status', "Updated IMEI {$imeiUnit->imei_1} details.");
    }

    /**
     * Inspect the full lifecycle of a serialized IMEI number.
     */
    public function lookupImei(Request $request, string $imei): JsonResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $result = $this->inventoryService->lookupImei($user, trim($imei));

        if ($result === null) {
            return response()->json([
                'message' => 'No IMEI record found across your authorized branches.',
            ], 404);
        }

        return response()->json(['imei' => $result]);
    }
}
