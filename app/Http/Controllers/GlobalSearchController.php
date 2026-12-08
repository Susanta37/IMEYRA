<?php

namespace App\Http\Controllers;

use App\Enums\ShopStatus;
use App\Models\Plan;
use App\Models\Product;
use App\Models\ProductImeiUnit;
use App\Models\Shop;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GlobalSearchController extends Controller
{
    /**
     * Search authorized tenants, shops, and plans for the global top header bar.
     */
    public function __invoke(Request $request): JsonResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $rawQuery = trim($request->string('q')->toString());
        if ($rawQuery === '') {
            return response()->json(['results' => []]);
        }

        $escapedQuery = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $rawQuery);
        $likePattern = "%{$escapedQuery}%";

        $results = [];

        if ($user->hasRole('super_admin')) {
            $shops = Shop::query()
                ->with(['owner:id,name,email'])
                ->where(function (Builder $query) use ($likePattern): void {
                    $query->where('name', 'like', $likePattern)
                        ->orWhere('city', 'like', $likePattern)
                        ->orWhere('gst_number', 'like', $likePattern)
                        ->orWhere('phone', 'like', $likePattern)
                        ->orWhereHas('owner', function (Builder $ownerQuery) use ($likePattern): void {
                            $ownerQuery->where('name', 'like', $likePattern)
                                ->orWhere('email', 'like', $likePattern);
                        });
                })
                ->latest()
                ->limit(8)
                ->get();

            foreach ($shops as $shop) {
                $results[] = [
                    'id' => "tenant-{$shop->id}",
                    'type' => 'tenant',
                    'title' => $shop->name,
                    'subtitle' => "{$shop->city} · {$shop->owner->name}",
                    'badge' => $shop->status->label(),
                    'href' => route('admin.dashboard', [
                        'status' => $shop->status->value,
                        'q' => $shop->name,
                    ]),
                ];
            }

            $plans = Plan::query()
                ->where('name', 'like', $likePattern)
                ->orderBy('price_monthly')
                ->limit(4)
                ->get();

            foreach ($plans as $plan) {
                $results[] = [
                    'id' => "plan-{$plan->id}",
                    'type' => 'plan',
                    'title' => $plan->name,
                    'subtitle' => '₹'.number_format($plan->price_monthly).'/mo',
                    'badge' => $plan->is_active ? 'Active' : 'Inactive',
                    'href' => route('admin.dashboard').'#plans',
                ];
            }

            return response()->json(['results' => $results]);
        }

        if ($user->current_shop_id !== null) {
            $imeiMatches = ProductImeiUnit::query()
                ->with('product:id,name,brand')
                ->where('shop_id', $user->current_shop_id)
                ->where(function (Builder $query) use ($likePattern): void {
                    $query->where('imei_1', 'like', $likePattern)
                        ->orWhere('imei_2', 'like', $likePattern);
                })
                ->limit(5)
                ->get();

            foreach ($imeiMatches as $unit) {
                $results[] = [
                    'id' => "imei-{$unit->id}",
                    'type' => 'imei',
                    'title' => "{$unit->product->name} ({$unit->imei_1})",
                    'subtitle' => trim(($unit->ram_storage ?? '').' · '.($unit->color ?? ''), ' ·'),
                    'badge' => $unit->status->label(),
                    'href' => route('inventory.index', ['search' => $unit->imei_1]),
                ];
            }

            $products = Product::query()
                ->where('shop_id', $user->current_shop_id)
                ->where(function (Builder $query) use ($likePattern): void {
                    $query->where('name', 'like', $likePattern)
                        ->orWhere('brand', 'like', $likePattern)
                        ->orWhere('sku_code', 'like', $likePattern);
                })
                ->limit(6)
                ->get(['id', 'name', 'brand', 'sku_code', 'stock_quantity']);

            foreach ($products as $product) {
                $results[] = [
                    'id' => "product-{$product->id}",
                    'type' => 'product',
                    'title' => $product->name,
                    'subtitle' => "{$product->brand} · {$product->sku_code}",
                    'badge' => "{$product->stock_quantity} in stock",
                    'href' => route('inventory.index', ['search' => $product->sku_code]),
                ];
            }
        }

        $shops = $user->shops()
            ->where('shops.status', ShopStatus::Active)
            ->where(function (Builder $query) use ($likePattern): void {
                $query->where('shops.name', 'like', $likePattern)
                    ->orWhere('shops.city', 'like', $likePattern);
            })
            ->limit(6)
            ->get(['shops.id', 'shops.name', 'shops.city']);

        foreach ($shops as $shop) {
            $results[] = [
                'id' => "shop-{$shop->id}",
                'type' => 'shop',
                'title' => $shop->name,
                'subtitle' => $shop->city,
                'badge' => $user->current_shop_id === $shop->id ? 'Current' : 'Switch',
                'shop_id' => $shop->id,
                'href' => route('dashboard'),
            ];
        }

        return response()->json(['results' => $results]);
    }
}
