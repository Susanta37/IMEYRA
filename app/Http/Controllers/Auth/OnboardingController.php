<?php

namespace App\Http\Controllers\Auth;

use App\Enums\ShopStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\StoreOnboardingRequest;
use App\Models\Plan;
use App\Models\Shop;
use App\Services\OnboardingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class OnboardingController extends Controller
{
    public function __construct(private readonly OnboardingService $onboardingService) {}

    /**
     * Display the multi-step shop onboarding wizard.
     */
    public function create(): Response
    {
        $plans = Plan::query()
            ->where('is_active', true)
            ->orderBy('price_monthly')
            ->get([
                'id',
                'name',
                'slug',
                'price_monthly',
                'price_yearly',
                'max_shops',
                'requires_admin_approval',
                'features',
            ]);

        return Inertia::render('auth/Onboarding', [
            'plans' => $plans,
        ]);
    }

    /**
     * Complete shop onboarding via Trial (pending approval) or Paid (instant activation).
     */
    public function store(StoreOnboardingRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $address = trim((string) $validated['address']);
        $pinCode = isset($validated['pin_code']) ? trim((string) $validated['pin_code']) : '';

        if ($pinCode !== '') {
            $address = "{$address} - {$pinCode}";
        }

        $result = $this->onboardingService->onboard([
            'name' => $validated['name'],
            'phone' => $validated['phone'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'shop_name' => $validated['shop_name'],
            'city' => $validated['city'],
            'address' => $address,
            'shop_phone' => $validated['shop_phone'],
            'gst_number' => $validated['gst_number'] ?? null,
            'business_type' => $validated['business_type'],
            'plan_id' => (int) $validated['plan_id'],
        ]);

        Auth::login($result['user']);
        $request->session()->regenerate();

        if ($result['requires_approval']) {
            return redirect()->route('onboarding.pending');
        }

        return redirect()->route('dashboard');
    }

    /**
     * Display the shop onboarding approval/status screen.
     */
    public function status(Request $request): Response|RedirectResponse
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
            ? $user->currentShop()->with('plan:id,name,slug')->first()
            : null;

        if ($shop === null) {
            /** @var Shop|null $fallbackShop */
            $fallbackShop = $user->shops()
                ->with('plan:id,name,slug')
                ->orderByPivot('is_default', 'desc')
                ->first();

            $shop = $fallbackShop;
        }

        if ($shop === null) {
            return redirect()->route('onboarding');
        }

        if ($shop->status === ShopStatus::Active) {
            return redirect()->route('dashboard');
        }

        return Inertia::render('auth/OnboardingStatus', [
            'shop' => [
                'id' => $shop->id,
                'name' => $shop->name,
                'city' => $shop->city,
                'status' => $shop->status->value,
                'status_label' => $shop->status->label(),
                'rejection_reason' => $shop->rejection_reason,
                'plan_name' => $shop->plan->name,
                'created_at' => $shop->created_at?->toFormattedDateString(),
            ],
        ]);
    }
}
