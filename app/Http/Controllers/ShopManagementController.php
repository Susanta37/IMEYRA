<?php

namespace App\Http\Controllers;

use App\Enums\ImeiStatus;
use App\Enums\ShopStatus;
use App\Http\Requests\Shop\StoreShopRequest;
use App\Http\Requests\Shop\SwitchShopRequest;
use App\Http\Requests\Shop\UpdateShopRequest;
use App\Models\Product;
use App\Models\ProductImeiUnit;
use App\Models\Shop;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ShopManagementController extends Controller
{
    /**
     * Display all branches owned or accessible by the authenticated user.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $currentShop = $user->currentShop()->with('plan')->firstOrFail();
        $ownedCount = $user->ownedShops()->count();
        $maxShops = $currentShop->plan->max_shops;

        $userBranches = $user->shops()
            ->with('plan:id,name,max_shops')
            ->orderBy('shops.id')
            ->get();

        $branchIds = $userBranches->pluck('id')->all();

        $productCounts = Product::query()
            ->whereIn('shop_id', $branchIds)
            ->selectRaw('shop_id, COUNT(*) as total')
            ->groupBy('shop_id')
            ->pluck('total', 'shop_id')
            ->all();

        $imeiCounts = ProductImeiUnit::query()
            ->whereIn('shop_id', $branchIds)
            ->where('status', ImeiStatus::InStock)
            ->selectRaw('shop_id, COUNT(*) as total')
            ->groupBy('shop_id')
            ->pluck('total', 'shop_id')
            ->all();

        $branches = $userBranches
            ->map(fn (Shop $shop): array => [
                'id' => $shop->id,
                'name' => $shop->name,
                'slug' => $shop->slug,
                'city' => $shop->city,
                'address' => $shop->address,
                'phone' => $shop->phone,
                'business_type' => $shop->business_type,
                'gst_number' => $shop->gst_number,
                'thermal_printer_size' => $shop->thermal_printer_size,
                'invoice_prefix' => $shop->invoice_prefix,
                'status' => $shop->status->value,
                'status_label' => $shop->status->label(),
                'products_count' => (int) ($productCounts[$shop->id] ?? 0),
                'in_stock_imei_count' => (int) ($imeiCounts[$shop->id] ?? 0),
                'is_current' => $user->current_shop_id === $shop->id,
                'plan_name' => $shop->plan->name,
            ])
            ->values()
            ->all();

        return Inertia::render('shop/Branches/Index', [
            'branches' => $branches,
            'plan' => [
                'name' => $currentShop->plan->name,
                'max_shops' => $maxShops,
            ],
            'ownedCount' => $ownedCount,
            'canCreateBranch' => $user->hasRole('shop_owner') && $ownedCount < $maxShops,
        ]);
    }

    /**
     * Switch the authenticated user's active shop branch.
     */
    public function switchBranch(SwitchShopRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $shopId = (int) $request->validated('shop_id');

        /** @var Shop|null $shop */
        $shop = $user->shops()
            ->where('shops.id', $shopId)
            ->where('shops.status', ShopStatus::Active)
            ->first();

        abort_if($shop === null, 403, 'You do not have access to an active shop with this ID.');

        $user->forceFill([
            'current_shop_id' => $shop->id,
        ])->save();

        return redirect()->back()->with('status', "Switched active branch to {$shop->name}.");
    }

    /**
     * Create a new shop branch if within the active plan's max_shops limit.
     */
    public function store(StoreShopRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $currentShop = $user->currentShop()->with('plan')->firstOrFail();
        $ownedCount = $user->ownedShops()->count();
        $maxShops = $currentShop->plan->max_shops;

        if ($ownedCount >= $maxShops) {
            throw ValidationException::withMessages([
                'branch_limit' => "Your {$currentShop->plan->name} plan supports up to {$maxShops} branch(es). Upgrade to add more branches.",
            ]);
        }

        $validated = $request->validated();
        $baseSlug = Str::slug((string) $validated['name']);
        $slug = $baseSlug !== '' ? $baseSlug : 'branch';
        $uniqueSlug = $slug.'-'.Str::lower(Str::random(4));

        $branch = Shop::query()->create([
            'owner_id' => $user->id,
            'plan_id' => $currentShop->plan_id,
            'name' => $validated['name'],
            'slug' => $uniqueSlug,
            'business_type' => $validated['business_type'],
            'gst_number' => $validated['gst_number'] ?? null,
            'phone' => $validated['phone'],
            'address' => $validated['address'],
            'city' => $validated['city'],
            'thermal_printer_size' => $validated['thermal_printer_size'] ?? '80mm',
            'invoice_prefix' => $validated['invoice_prefix'] ?? 'INV',
            'status' => ShopStatus::Active,
            'approved_by' => $currentShop->approved_by,
            'approved_at' => now(),
        ]);

        $branch->users()->attach($user->id, [
            'role_in_shop' => 'shop_owner',
            'is_default' => false,
        ]);

        return redirect()->back()->with('status', "Branch {$branch->name} created and activated.");
    }

    /**
     * Update branch profile, GSTIN, address, thermal printer size, and invoice prefix.
     */
    public function update(UpdateShopRequest $request, Shop $shop): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $hasAccess = $user->shops()->where('shops.id', $shop->id)->exists();
        abort_if(! $hasAccess, 403);

        $shop->forceFill($request->validated())->save();

        return redirect()->back()->with('status', "Saved settings for {$shop->name}.");
    }
}
