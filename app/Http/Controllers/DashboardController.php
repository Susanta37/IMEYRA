<?php

namespace App\Http\Controllers;

use App\Services\InventoryService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(public InventoryService $inventoryService) {}

    /**
     * Render the verified shop owner workspace overview with real-time KPIs.
     */
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $activeShop = $user->currentShop()->with('plan:id,name,max_shops')->firstOrFail();
        $summary = $this->inventoryService->getDashboardSummary(
            $user,
            $activeShop,
            $request->boolean('all_branches'),
        );

        return Inertia::render('shop/Dashboard', $summary);
    }
}
