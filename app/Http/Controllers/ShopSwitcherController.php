<?php

namespace App\Http\Controllers;

use App\Enums\ShopStatus;
use App\Http\Requests\Shop\SwitchShopRequest;
use App\Models\Shop;
use Illuminate\Http\RedirectResponse;

class ShopSwitcherController extends Controller
{
    /**
     * Switch the authenticated user's active shop branch.
     */
    public function __invoke(SwitchShopRequest $request): RedirectResponse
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

        return redirect()->back()->with('status', "Switched active shop to {$shop->name}.");
    }
}
