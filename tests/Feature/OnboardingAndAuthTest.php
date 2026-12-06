<?php

use App\Enums\ShopStatus;
use App\Mail\ShopActivatedMail;
use App\Mail\ShopApprovedMail;
use App\Mail\ShopOnboardingPendingMail;
use App\Mail\ShopRejectedMail;
use App\Models\Plan;
use App\Models\Shop;
use App\Models\User;
use Database\Seeders\RolePermissionAndAdminSeeder;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    Mail::fake();
    $this->seed(RolePermissionAndAdminSeeder::class);
});

test('seeder creates roles, permissions, default plans, and super admin user', function () {
    $admin = User::query()->where('email', 'admin@saas.com')->first();

    expect($admin)->not->toBeNull()
        ->and($admin?->hasRole('super_admin'))->toBeTrue()
        ->and(Plan::query()->count())->toBe(3);
});

test('onboarding with trial plan creates pending shop and redirects to pending status', function () {
    $trialPlan = Plan::query()->where('slug', 'counter-starter')->firstOrFail();

    $response = $this->post(route('onboarding.store'), [
        'name' => 'Arjun Verma',
        'phone' => '9876500112',
        'email' => 'arjun@vermamobiles.in',
        'password' => 'Password@123',
        'password_confirmation' => 'Password@123',
        'shop_name' => 'Verma Mobile Care',
        'city' => 'Pune',
        'address' => 'FC Road, Shop 12',
        'shop_phone' => '02025678900',
        'has_gst' => false,
        'business_type' => 'both',
        'plan_id' => $trialPlan->id,
        'billing_cycle' => 'monthly',
    ]);

    $response->assertRedirect(route('onboarding.pending'));
    $this->assertAuthenticated();

    $user = User::query()->where('email', 'arjun@vermamobiles.in')->firstOrFail();
    $shop = Shop::query()->where('owner_id', $user->id)->firstOrFail();

    expect($user->hasRole('shop_owner'))->toBeTrue()
        ->and($user->current_shop_id)->toBe($shop->id)
        ->and($shop->status)->toBe(ShopStatus::PendingApproval);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertRedirect(route('onboarding.pending'));

    $this->actingAs($user)
        ->get(route('onboarding.pending'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/OnboardingStatus')
            ->where('shop.name', 'Verma Mobile Care')
            ->where('shop.plan_name', 'Counter Starter')
            ->where('shop.status', ShopStatus::PendingApproval->value)
        );

    Mail::assertSent(ShopOnboardingPendingMail::class, function (ShopOnboardingPendingMail $mail) use ($user): bool {
        $rendered = $mail->render();

        return $mail->hasTo($user->email)
            && str_contains($rendered, config('app.name'))
            && ! str_contains(strtolower($rendered), 'admin');
    });
});

test('onboarding with paid plan activates shop immediately and redirects to dashboard', function () {
    $proPlan = Plan::query()->where('slug', 'pro-shop')->firstOrFail();

    $response = $this->post(route('onboarding.store'), [
        'name' => 'Kiran Patel',
        'phone' => '9825011223',
        'email' => 'kiran@pateltelecom.in',
        'password' => 'Password@123',
        'password_confirmation' => 'Password@123',
        'shop_name' => 'Patel Telecom Hub',
        'city' => 'Ahmedabad',
        'pin_code' => '380009',
        'address' => 'CG Road, Navrangpura',
        'shop_phone' => '07926401234',
        'has_gst' => true,
        'gst_number' => '24AABCP1234D1Z5',
        'business_type' => 'retail',
        'plan_id' => $proPlan->id,
        'billing_cycle' => 'yearly',
        'payment_confirmed' => true,
    ]);

    $response->assertRedirect(route('dashboard'));
    $this->assertAuthenticated();

    $user = User::query()->where('email', 'kiran@pateltelecom.in')->firstOrFail();
    $shop = Shop::query()->where('owner_id', $user->id)->firstOrFail();

    expect($shop->status)->toBe(ShopStatus::Active)
        ->and($shop->gst_number)->toBe('24AABCP1234D1Z5')
        ->and($shop->address)->toBe('CG Road, Navrangpura - 380009');

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk();

    Mail::assertSent(ShopActivatedMail::class, fn (ShopActivatedMail $mail): bool => $mail->hasTo($user->email));
});

test('paid plan onboarding requires simulated payment confirmation', function () {
    $proPlan = Plan::query()->where('slug', 'pro-shop')->firstOrFail();

    $response = $this->post(route('onboarding.store'), [
        'name' => 'Kiran Patel',
        'phone' => '9825011224',
        'email' => 'kiran2@pateltelecom.in',
        'password' => 'Password@123',
        'password_confirmation' => 'Password@123',
        'shop_name' => 'Patel Telecom Hub 2',
        'city' => 'Ahmedabad',
        'address' => 'CG Road',
        'shop_phone' => '07926401234',
        'has_gst' => false,
        'business_type' => 'both',
        'plan_id' => $proPlan->id,
        'billing_cycle' => 'monthly',
        'payment_confirmed' => false,
    ]);

    $response->assertSessionHasErrors('payment_confirmed');
    $this->assertGuest();
});

test('users can authenticate using mobile phone number and redirect according to role and shop status', function () {
    $adminResponse = $this->post(route('login.store'), [
        'email' => 'admin@saas.com',
        'password' => 'Password@123',
    ]);
    $adminResponse->assertRedirect(route('admin.dashboard', absolute: false));
    $this->post(route('logout'));

    $owner = User::factory()->create(['phone' => '9811122233']);
    $owner->assignRole('shop_owner');
    $pendingShop = Shop::factory()->pendingApproval()->create(['owner_id' => $owner->id]);
    $pendingShop->users()->attach($owner->id, ['role_in_shop' => 'owner', 'is_default' => true]);
    $owner->forceFill(['current_shop_id' => $pendingShop->id])->save();

    $ownerResponse = $this->post(route('login.store'), [
        'email' => '9811122233',
        'password' => 'password',
    ]);
    $ownerResponse->assertRedirect(route('onboarding.pending'));
});

test('super admin can approve and reject pending shops while non admins are forbidden', function () {
    $admin = User::query()->where('email', 'admin@saas.com')->firstOrFail();
    $owner = User::factory()->create();
    $owner->assignRole('shop_owner');
    $shop = Shop::factory()->pendingApproval()->create(['owner_id' => $owner->id]);
    $shop->users()->attach($owner->id, ['role_in_shop' => 'owner', 'is_default' => true]);
    $owner->forceFill(['current_shop_id' => $shop->id])->save();

    $this->actingAs($owner)
        ->post(route('admin.shops.approve', $shop))
        ->assertForbidden();

    $this->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/Dashboard')
            ->has('plans', Plan::query()->count())
            ->has('stats.total')
            ->where('statusFilter', 'all')
        );

    $this->actingAs($admin)
        ->post(route('admin.shops.approve', $shop))
        ->assertRedirect();

    expect($shop->fresh()?->status)->toBe(ShopStatus::Active)
        ->and($shop->fresh()?->approved_by)->toBe($admin->id);

    $this->actingAs($owner)
        ->get(route('dashboard'))
        ->assertOk();

    $this->actingAs($admin)
        ->post(route('admin.shops.reject', $shop), [
            'rejection_reason' => 'Invalid GST certificate uploaded.',
        ])
        ->assertRedirect();

    expect($shop->fresh()?->status)->toBe(ShopStatus::Rejected)
        ->and($shop->fresh()?->rejection_reason)->toBe('Invalid GST certificate uploaded.');

    $this->actingAs($owner)
        ->get(route('dashboard'))
        ->assertRedirect(route('onboarding.status'));

    Mail::assertSent(ShopApprovedMail::class, fn (ShopApprovedMail $mail): bool => $mail->hasTo($owner->email));
    Mail::assertSent(ShopRejectedMail::class, function (ShopRejectedMail $mail) use ($owner): bool {
        $rendered = $mail->render();

        return $mail->hasTo($owner->email)
            && str_contains($rendered, 'Invalid GST certificate uploaded.')
            && ! str_contains(strtolower($rendered), 'admin');
    });
});

test('multi-shop owner can switch between active shops and cannot switch to unauthorized shops', function () {
    $owner = User::factory()->create();
    $owner->assignRole('shop_owner');

    $shopA = Shop::factory()->create(['owner_id' => $owner->id, 'name' => 'Branch Alpha']);
    $shopB = Shop::factory()->create(['owner_id' => $owner->id, 'name' => 'Branch Beta']);
    $foreignShop = Shop::factory()->create(['name' => 'Other Owner Shop']);

    $shopA->users()->attach($owner->id, ['role_in_shop' => 'owner', 'is_default' => true]);
    $shopB->users()->attach($owner->id, ['role_in_shop' => 'owner', 'is_default' => false]);
    $owner->forceFill(['current_shop_id' => $shopA->id])->save();

    $this->actingAs($owner)
        ->post(route('shops.switch'), ['shop_id' => $shopB->id])
        ->assertRedirect();

    expect($owner->fresh()?->current_shop_id)->toBe($shopB->id);

    $this->actingAs($owner)
        ->post(route('shops.switch'), ['shop_id' => $foreignShop->id])
        ->assertForbidden();
});
