<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ShopStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\RejectShopRequest;
use App\Mail\ShopApprovedMail;
use App\Mail\ShopRejectedMail;
use App\Models\Plan;
use App\Models\Shop;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

class ShopApprovalController extends Controller
{
    /**
     * Display the super admin shop approval queue and tenant overview.
     */
    public function index(Request $request): Response
    {
        $shops = Shop::query()
            ->with(['owner:id,name,email,phone', 'plan:id,name,slug,requires_admin_approval'])
            ->latest()
            ->get()
            ->map(fn (Shop $shop): array => [
                'id' => $shop->id,
                'name' => $shop->name,
                'city' => $shop->city,
                'phone' => $shop->phone,
                'gst_number' => $shop->gst_number,
                'business_type' => $shop->business_type,
                'status' => $shop->status->value,
                'status_label' => $shop->status->label(),
                'rejection_reason' => $shop->rejection_reason,
                'created_at' => $shop->created_at?->toFormattedDateString(),
                'owner' => [
                    'name' => $shop->owner->name,
                    'email' => $shop->owner->email,
                    'phone' => $shop->owner->phone,
                ],
                'plan' => [
                    'name' => $shop->plan->name,
                    'requires_admin_approval' => $shop->plan->requires_admin_approval,
                ],
            ]);

        $plans = Plan::query()
            ->withCount('shops')
            ->orderBy('price_monthly')
            ->get()
            ->map(fn (Plan $plan): array => [
                'id' => $plan->id,
                'name' => $plan->name,
                'slug' => $plan->slug,
                'price_monthly' => $plan->price_monthly,
                'price_yearly' => $plan->price_yearly,
                'max_shops' => $plan->max_shops,
                'monthly_import_limit' => $plan->monthly_import_limit,
                'requires_admin_approval' => $plan->requires_admin_approval,
                'shops_count' => $plan->shops_count,
                'is_active' => $plan->is_active,
            ]);

        return Inertia::render('admin/Dashboard', [
            'shops' => $shops,
            'plans' => $plans,
            'statusFilter' => $request->string('status')->toString() ?: 'all',
            'searchFilter' => $request->string('q')->toString(),
            'stats' => [
                'total' => $shops->count(),
                'pending' => $shops->where('status', ShopStatus::PendingApproval->value)->count(),
                'active' => $shops->where('status', ShopStatus::Active->value)->count(),
                'rejected' => $shops->where('status', ShopStatus::Rejected->value)->count(),
            ],
        ]);
    }

    /**
     * Approve a pending shop so the owner and staff can access the POS dashboard.
     */
    public function approve(Request $request, Shop $shop): RedirectResponse
    {
        $admin = $request->user();
        abort_if($admin === null, 403);

        $shop->forceFill([
            'status' => ShopStatus::Active,
            'approved_by' => $admin->id,
            'approved_at' => now(),
            'rejection_reason' => null,
        ])->save();

        $owner = $shop->owner;
        if ($owner->current_shop_id === null) {
            $owner->forceFill(['current_shop_id' => $shop->id])->save();
        }

        Mail::to($owner->email)->send(new ShopApprovedMail($shop));

        return redirect()->back()->with('status', "{$shop->name} has been approved and activated.");
    }

    /**
     * Reject a shop onboarding request with a clear reason.
     */
    public function reject(RejectShopRequest $request, Shop $shop): RedirectResponse
    {
        $admin = $request->user();
        abort_if($admin === null, 403);

        $shop->forceFill([
            'status' => ShopStatus::Rejected,
            'approved_by' => $admin->id,
            'approved_at' => null,
            'rejection_reason' => $request->validated('rejection_reason'),
        ])->save();

        Mail::to($shop->owner->email)->send(new ShopRejectedMail($shop));

        return redirect()->back()->with('status', "{$shop->name} has been rejected.");
    }
}
