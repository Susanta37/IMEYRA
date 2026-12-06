<?php

namespace App\Http\Middleware;

use App\Enums\ShopStatus;
use App\Models\Shop;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        if ($user !== null) {
            $user->loadMissing(['roles:id,name', 'currentShop:id,plan_id,name,slug,city,status']);
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user,
                'roles' => $user?->getRoleNames()->values()->all() ?? [],
                'currentShop' => $user?->currentShop ? [
                    'id' => $user->currentShop->id,
                    'name' => $user->currentShop->name,
                    'slug' => $user->currentShop->slug,
                    'city' => $user->currentShop->city,
                    'status' => $user->currentShop->status->value,
                ] : null,
                'shops' => $user !== null
                    ? $user->shops()
                        ->where('shops.status', ShopStatus::Active)
                        ->get(['shops.id', 'shops.name', 'shops.slug', 'shops.city'])
                        ->map(fn (Shop $shop): array => [
                            'id' => $shop->id,
                            'name' => $shop->name,
                            'slug' => $shop->slug,
                            'city' => $shop->city,
                        ])
                        ->values()
                        ->all()
                    : [],
            ],
            'flash' => [
                'status' => $request->session()->get('status'),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
