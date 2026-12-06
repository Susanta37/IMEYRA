<?php

namespace App\Services;

use App\Enums\ShopStatus;
use App\Mail\ShopActivatedMail;
use App\Mail\ShopOnboardingPendingMail;
use App\Models\Plan;
use App\Models\Shop;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class OnboardingService
{
    /**
     * Create the owner user, initial shop, pivot assignment, and plan activation state.
     *
     * @param  array{
     *     name: string,
     *     phone: string,
     *     email: string,
     *     password: string,
     *     shop_name: string,
     *     city: string,
     *     address: string,
     *     shop_phone: string,
     *     gst_number?: string|null,
     *     business_type: string,
     *     plan_id: int
     * }  $data
     * @return array{user: User, shop: Shop, requires_approval: bool}
     */
    public function onboard(array $data): array
    {
        return DB::transaction(function () use ($data): array {
            /** @var Plan $plan */
            $plan = Plan::query()->findOrFail($data['plan_id']);

            $user = new User([
                'name' => $data['name'],
                'email' => $data['email'],
                'phone' => $data['phone'],
                'password' => $data['password'],
                'is_active' => true,
            ]);
            $user->email_verified_at = Carbon::now();
            $user->save();

            $user->assignRole('shop_owner');

            $requiresApproval = $plan->requires_admin_approval;
            $status = $requiresApproval
                ? ShopStatus::PendingApproval
                : ShopStatus::Active;

            $shop = Shop::query()->create([
                'owner_id' => $user->id,
                'plan_id' => $plan->id,
                'name' => $data['shop_name'],
                'slug' => $this->generateUniqueSlug($data['shop_name']),
                'business_type' => $data['business_type'],
                'gst_number' => $data['gst_number'] ?? null,
                'phone' => $data['shop_phone'],
                'address' => $data['address'],
                'city' => $data['city'],
                'status' => $status,
                'approved_by' => null,
                'approved_at' => $requiresApproval ? null : now(),
                'rejection_reason' => null,
            ]);

            $shop->users()->attach($user->id, [
                'role_in_shop' => 'owner',
                'is_default' => true,
            ]);

            $user->forceFill([
                'current_shop_id' => $shop->id,
            ])->save();

            DB::afterCommit(function () use ($user, $shop, $requiresApproval): void {
                $mailable = $requiresApproval
                    ? new ShopOnboardingPendingMail($shop)
                    : new ShopActivatedMail($shop);

                Mail::to($user->email)->send($mailable);
            });

            return [
                'user' => $user->fresh(['currentShop', 'roles']) ?? $user,
                'shop' => $shop,
                'requires_approval' => $requiresApproval,
            ];
        });
    }

    private function generateUniqueSlug(string $shopName): string
    {
        $base = Str::slug($shopName);
        if ($base === '') {
            $base = 'mobile-shop';
        }

        $slug = $base;
        $counter = 1;

        while (Shop::query()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
