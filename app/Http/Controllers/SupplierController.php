<?php

namespace App\Http\Controllers;

use App\Enums\SupplierType;
use App\Http\Requests\Inventory\StoreSupplierRequest;
use App\Http\Requests\Inventory\UpdateSupplierRequest;
use App\Models\ProductImeiUnit;
use App\Models\StockMovement;
use App\Models\Supplier;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SupplierController extends Controller
{
    /**
     * Display paginated suppliers scoped to the active shop branch.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $activeShop = $user->currentShop()->firstOrFail();
        $search = trim($request->string('search')->toString());
        $supplierType = $request->string('supplier_type')->toString();

        $query = Supplier::query()->where('shop_id', $activeShop->id);

        if ($search !== '') {
            $escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $search);
            $like = "%{$escaped}%";

            $query->where(function (Builder $builder) use ($like): void {
                $builder->where('name', 'like', $like)
                    ->orWhere('company_name', 'like', $like)
                    ->orWhere('phone', 'like', $like)
                    ->orWhere('gst_number', 'like', $like)
                    ->orWhere('city', 'like', $like);
            });
        }

        if ($supplierType !== '' && $supplierType !== 'all') {
            $query->where('supplier_type', $supplierType);
        }

        $suppliers = $query
            ->latest()
            ->paginate(12)
            ->withQueryString();

        $supplierIds = $suppliers->getCollection()->pluck('id')->all();

        $imeiCounts = $supplierIds !== []
            ? ProductImeiUnit::query()
                ->where('shop_id', $activeShop->id)
                ->whereIn('supplier_id', $supplierIds)
                ->selectRaw('supplier_id, COUNT(*) as total')
                ->groupBy('supplier_id')
                ->pluck('total', 'supplier_id')
                ->all()
            : [];

        $movementCounts = $supplierIds !== []
            ? StockMovement::query()
                ->where('shop_id', $activeShop->id)
                ->whereIn('supplier_id', $supplierIds)
                ->selectRaw('supplier_id, COALESCE(SUM(quantity), 0) as total')
                ->groupBy('supplier_id')
                ->pluck('total', 'supplier_id')
                ->all()
            : [];

        $suppliers->through(function (Supplier $supplier) use ($imeiCounts, $movementCounts): array {
            $imeiCount = (int) ($imeiCounts[$supplier->id] ?? 0);
            $movementQty = (int) ($movementCounts[$supplier->id] ?? 0);

            return [
                'id' => $supplier->id,
                'name' => $supplier->name,
                'company_name' => $supplier->company_name,
                'phone' => $supplier->phone,
                'email' => $supplier->email,
                'gst_number' => $supplier->gst_number,
                'supplier_type' => $supplier->supplier_type->value,
                'supplier_type_label' => $supplier->supplier_type->label(),
                'city' => $supplier->city,
                'address' => $supplier->address,
                'opening_balance' => (float) $supplier->opening_balance,
                'notes' => $supplier->notes,
                'is_active' => $supplier->is_active,
                'imei_units_count' => $imeiCount,
                'total_stock_ins' => max($imeiCount, $movementQty),
            ];
        });

        $statsByType = Supplier::query()
            ->where('shop_id', $activeShop->id)
            ->selectRaw('supplier_type, COUNT(*) as total')
            ->groupBy('supplier_type')
            ->pluck('total', 'supplier_type')
            ->all();

        $totalCount = array_sum(array_map('intval', $statsByType));

        return Inertia::render('shop/Suppliers/Index', [
            'suppliers' => $suppliers,
            'stats' => [
                'total' => $totalCount,
                'distributors' => (int) ($statsByType[SupplierType::Distributor->value] ?? 0),
                'spare_parts' => (int) ($statsByType[SupplierType::SpareParts->value] ?? 0),
                'wholesalers' => (int) ($statsByType[SupplierType::Wholesaler->value] ?? 0),
                'used_dealers' => (int) ($statsByType[SupplierType::UsedPhoneDealer->value] ?? 0),
            ],
            'filters' => [
                'search' => $search,
                'supplier_type' => $supplierType ?: 'all',
            ],
        ]);
    }

    /**
     * Create a new supplier for the active branch (supports both Inertia redirects & JSON Quick Add).
     */
    public function store(StoreSupplierRequest $request): RedirectResponse|JsonResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $activeShop = $user->currentShop()->firstOrFail();
        $validated = $request->validated();

        $supplier = Supplier::query()->create([
            'shop_id' => $activeShop->id,
            'name' => $validated['name'],
            'company_name' => $validated['company_name'] ?? null,
            'phone' => $validated['phone'],
            'email' => $validated['email'] ?? null,
            'gst_number' => $validated['gst_number'] ?? null,
            'supplier_type' => $validated['supplier_type'],
            'city' => $validated['city'] ?? null,
            'address' => $validated['address'] ?? null,
            'opening_balance' => $validated['opening_balance'] ?? 0,
            'notes' => $validated['notes'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        if ($request->expectsJson()) {
            return response()->json([
                'supplier' => [
                    'id' => $supplier->id,
                    'name' => $supplier->name,
                    'company_name' => $supplier->company_name,
                    'phone' => $supplier->phone,
                    'supplier_type' => $supplier->supplier_type->value,
                    'supplier_type_label' => $supplier->supplier_type->label(),
                ],
            ], 201);
        }

        return redirect()->back()->with('status', "Supplier {$supplier->name} added.");
    }

    /**
     * Update supplier details or active status for the active branch.
     */
    public function update(UpdateSupplierRequest $request, Supplier $supplier): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);
        abort_if($supplier->shop_id !== $user->current_shop_id, 403);

        $supplier->forceFill($request->validated())->save();

        return redirect()->back()->with('status', "Updated supplier {$supplier->name}.");
    }

    /**
     * Delete a supplier cleanly (existing IMEI units & stock movements retain null supplier_id).
     */
    public function destroy(Request $request, Supplier $supplier): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);
        abort_if($supplier->shop_id !== $user->current_shop_id, 403);

        $name = $supplier->name;
        $supplier->delete();

        return redirect()->back()->with('status', "Deleted supplier {$name}.");
    }
}
