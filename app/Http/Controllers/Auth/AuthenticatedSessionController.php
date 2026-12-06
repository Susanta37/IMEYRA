<?php

namespace App\Http\Controllers\Auth;

use App\Enums\ShopStatus;
use App\Models\Shop;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Laravel\Fortify\Contracts\LoginResponse;
use Laravel\Fortify\Http\Controllers\AuthenticatedSessionController as FortifyAuthenticatedSessionController;
use Laravel\Fortify\Http\Requests\LoginRequest;
use Symfony\Component\HttpFoundation\Response;

class AuthenticatedSessionController extends FortifyAuthenticatedSessionController
{
    /**
     * Authenticate the user and redirect based on platform role and shop approval status.
     *
     * @return mixed
     */
    public function store(LoginRequest $request)
    {
        return $this->loginPipeline($request)->then(function (Request $request): Response {
            /** @var User|null $user */
            $user = $request->user();

            if ($user === null) {
                return app(LoginResponse::class)->toResponse($request);
            }

            return $this->resolvePostLoginRedirect($user);
        });
    }

    private function resolvePostLoginRedirect(User $user): RedirectResponse
    {
        if ($user->hasRole('super_admin')) {
            return redirect()->intended(route('admin.dashboard', absolute: false));
        }

        $shop = $user->currentShop;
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

        if ($shop !== null) {
            if ($shop->status === ShopStatus::PendingApproval) {
                return redirect()->route('onboarding.pending');
            }

            if (in_array($shop->status, [ShopStatus::Suspended, ShopStatus::Rejected], true)) {
                return redirect()->route('onboarding.status');
            }
        }

        return redirect()->intended(route('dashboard', absolute: false));
    }
}
