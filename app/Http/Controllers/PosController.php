<?php

namespace App\Http\Controllers;

use App\Enums\ImeiStatus;
use App\Http\Requests\Pos\StoreInvoiceRequest;
use App\Models\Product;
use App\Models\ProductImeiUnit;
use App\Services\PosService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PosController extends Controller
{
    public function __construct(public PosService $posService) {}

    /**
     * Render the high-speed POS terminal for the active branch.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $activeShop = $user->currentShop()->firstOrFail();

        $products = Product::query()
            ->where('shop_id', $activeShop->id)
            ->where('is_active', true)
            ->where('stock_quantity', '>', 0)
            ->with([
                'imeiUnits' => fn ($query) => $query
                    ->where('status', ImeiStatus::InStock)
                    ->orderBy('purchased_at'),
            ])
            ->orderBy('name')
            ->limit(60)
            ->get()
            ->map(fn (Product $product): array => $this->formatPosProduct($product))
            ->values()
            ->all();

        return Inertia::render('shop/Pos/Index', [
            'initialProducts' => $products,
            'shopSettings' => [
                'id' => $activeShop->id,
                'name' => $activeShop->name,
                'city' => $activeShop->city,
                'address' => $activeShop->address,
                'phone' => $activeShop->phone,
                'gst_number' => $activeShop->gst_number,
                'thermal_printer_size' => $activeShop->thermal_printer_size,
                'invoice_prefix' => $activeShop->invoice_prefix,
            ],
        ]);
    }

    /**
     * Fast scanner & catalog search endpoint: exact IMEI match returns 1-step add payload.
     */
    public function scan(Request $request): JsonResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $activeShop = $user->currentShop()->firstOrFail();
        $query = trim($request->string('q')->toString());
        $category = trim($request->string('category')->toString());

        if ($query !== '') {
            /** @var ProductImeiUnit|null $exactUnit */
            $exactUnit = ProductImeiUnit::query()
                ->with('product')
                ->where('shop_id', $activeShop->id)
                ->where('status', ImeiStatus::InStock)
                ->where(function (Builder $builder) use ($query): void {
                    $builder->where('imei_1', $query)
                        ->orWhere('imei_2', $query)
                        ->orWhere('serial_number', $query);
                })
                ->first();

            if ($exactUnit !== null && $exactUnit->product->is_active) {
                return response()->json([
                    'type' => 'imei_exact',
                    'product' => $this->formatPosProduct($exactUnit->product),
                    'imei_unit' => $this->formatImeiUnit($exactUnit),
                ]);
            }
        }

        $productQuery = Product::query()
            ->where('shop_id', $activeShop->id)
            ->where('is_active', true)
            ->where('stock_quantity', '>', 0)
            ->with([
                'imeiUnits' => fn ($q) => $q
                    ->where('status', ImeiStatus::InStock)
                    ->orderBy('purchased_at'),
            ]);

        if ($category !== '' && $category !== 'all') {
            $productQuery->where('category', $category);
        }

        if ($query !== '') {
            $escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $query);
            $like = "%{$escaped}%";

            $productQuery->where(function (Builder $builder) use ($like): void {
                $builder->where('name', 'like', $like)
                    ->orWhere('brand', 'like', $like)
                    ->orWhere('model_number', 'like', $like)
                    ->orWhere('sku_code', 'like', $like);
            });
        }

        $products = $productQuery
            ->orderBy('name')
            ->limit(60)
            ->get()
            ->map(fn (Product $product): array => $this->formatPosProduct($product))
            ->values()
            ->all();

        return response()->json([
            'type' => 'product_list',
            'products' => $products,
        ]);
    }

    /**
     * Finalize GST invoice checkout, split payments, and stock deductions inside DB transaction.
     */
    public function checkout(StoreInvoiceRequest $request): JsonResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $activeShop = $user->currentShop()->firstOrFail();
        $invoice = $this->posService->checkout($activeShop, $user, $request->validated());

        return response()->json([
            'invoice' => $this->posService->formatInvoicePayload($invoice),
        ], 201);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatPosProduct(Product $product): array
    {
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
            'selling_price' => (float) $product->selling_price,
            'stock_quantity' => $product->stock_quantity,
            'imei_units' => $product->relationLoaded('imeiUnits')
                ? $product->imeiUnits->map(fn (ProductImeiUnit $unit): array => $this->formatImeiUnit($unit))->values()->all()
                : [],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function formatImeiUnit(ProductImeiUnit $unit): array
    {
        return [
            'id' => $unit->id,
            'imei_1' => $unit->imei_1,
            'imei_2' => $unit->imei_2,
            'serial_number' => $unit->serial_number,
            'color' => $unit->color,
            'ram_storage' => $unit->ram_storage,
            'condition_label' => $unit->condition->label(),
            'selling_price' => (float) $unit->selling_price,
        ];
    }
}
