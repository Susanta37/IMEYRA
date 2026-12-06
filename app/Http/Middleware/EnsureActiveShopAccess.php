<?php

namespace App\Http\Middleware;

use App\Enums\ShopStatus;
use App\Models\Shop;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureActiveShopAccess
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null) {
            return redirect()->route('login');
        }

        if ($user->hasRole('super_admin')) {
            return redirect()->route('admin.dashboard');
        }

        /** @var Shop|null $shop */
        $shop = $user->current_shop_id !== null
            ? $user->currentShop()->first()
            : null;

        if ($shop === null) {
            /** @var Shop|null $fallbackShop */
            $fallbackShop = $user->shops()
                ->orderByPivot('is_default', 'desc')
                ->first();

            if ($fallbackShop !== null) {
                $user->forceFill(['current_shop_id' => $fallbackShop->id])->save();
                $shop = $fallbackShop;
            }
        }

        if ($shop === null) {
            return redirect()->route('onboarding');
        }

        if ($shop->status === ShopStatus::PendingApproval) {
            return redirect()->route('onboarding.pending');
        }

        if (in_array($shop->status, [ShopStatus::Suspended, ShopStatus::Rejected], true)) {
            return redirect()->route('onboarding.status');
        }

        return $next($request);
    }
}
