<?php

use App\Enums\ShopStatus;
use App\Models\Plan;
use App\Models\Shop;
use App\Models\User;
use Database\Seeders\RolePermissionAndAdminSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(RolePermissionAndAdminSeeder::class);
});

test('guests cannot access the global search endpoint', function () {
    $this->getJson(route('global-search', ['q' => 'balaji']))
        ->assertUnauthorized();
});

test('super admin can search shops and plans globally and filter admin dashboard by query', function () {
    $admin = User::query()->where('email', 'admin@saas.com')->firstOrFail();
    $proPlan = Plan::query()->where('slug', 'pro-shop')->firstOrFail();
    $owner = User::factory()->create(['name' => 'Rajesh Sharma']);

    $shop = Shop::query()->create([
        'owner_id' => $owner->id,
        'plan_id' => $proPlan->id,
        'name' => 'Balaji Mobiles',
        'slug' => 'balaji-mobiles',
        'city' => 'Bengaluru',
        'address' => 'MG Road 14',
        'phone' => '9845012345',
        'has_gst' => false,
        'business_type' => 'both',
        'status' => ShopStatus::Active,
    ]);

    $response = $this->actingAs($admin)
        ->getJson(route('global-search', ['q' => 'Balaji']));

    $response->assertOk()
        ->assertJsonFragment([
            'id' => "tenant-{$shop->id}",
            'type' => 'tenant',
            'title' => 'Balaji Mobiles',
        ]);

    $planResponse = $this->actingAs($admin)
        ->getJson(route('global-search', ['q' => 'Pro Shop']));

    $planResponse->assertOk()
        ->assertJsonFragment([
            'id' => "plan-{$proPlan->id}",
            'type' => 'plan',
            'title' => 'Pro Shop',
        ]);

    $this->actingAs($admin)
        ->get(route('admin.dashboard', ['q' => 'Balaji']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/Dashboard')
            ->where('searchFilter', 'Balaji')
        );
});

test('shop owner global search is isolated to their own active shops', function () {
    $proPlan = Plan::query()->where('slug', 'pro-shop')->firstOrFail();
    $owner = User::factory()->create();
    $owner->assignRole('shop_owner');

    $otherOwner = User::factory()->create();
    $otherOwner->assignRole('shop_owner');

    $ownActiveShop = Shop::query()->create([
        'owner_id' => $owner->id,
        'plan_id' => $proPlan->id,
        'name' => 'Sunrise Telecom',
        'slug' => 'sunrise-telecom',
        'city' => 'Jaipur',
        'address' => 'MI Road',
        'phone' => '9829011111',
        'has_gst' => false,
        'business_type' => 'retail',
        'status' => ShopStatus::Active,
    ]);
    $ownActiveShop->users()->attach($owner->id, ['role_in_shop' => 'shop_owner', 'is_default' => true]);

    $ownPendingShop = Shop::query()->create([
        'owner_id' => $owner->id,
        'plan_id' => $proPlan->id,
        'name' => 'Sunrise Pending Branch',
        'slug' => 'sunrise-pending',
        'city' => 'Jaipur',
        'address' => 'Tonk Road',
        'phone' => '9829022222',
        'has_gst' => false,
        'business_type' => 'retail',
        'status' => ShopStatus::PendingApproval,
    ]);
    $ownPendingShop->users()->attach($owner->id, ['role_in_shop' => 'shop_owner', 'is_default' => false]);

    $otherShop = Shop::query()->create([
        'owner_id' => $otherOwner->id,
        'plan_id' => $proPlan->id,
        'name' => 'Sunrise Rival Store',
        'slug' => 'sunrise-rival',
        'city' => 'Delhi',
        'address' => 'Karol Bagh',
        'phone' => '9811033333',
        'has_gst' => false,
        'business_type' => 'retail',
        'status' => ShopStatus::Active,
    ]);
    $otherShop->users()->attach($otherOwner->id, ['role_in_shop' => 'shop_owner', 'is_default' => true]);

    $owner->forceFill(['current_shop_id' => $ownActiveShop->id])->save();

    $response = $this->actingAs($owner)
        ->getJson(route('global-search', ['q' => 'Sunrise']));

    $response->assertOk()
        ->assertJsonCount(1, 'results')
        ->assertJsonFragment([
            'id' => "shop-{$ownActiveShop->id}",
            'type' => 'shop',
            'title' => 'Sunrise Telecom',
        ])
        ->assertJsonMissing(['title' => 'Sunrise Pending Branch'])
        ->assertJsonMissing(['title' => 'Sunrise Rival Store']);
});

test('blank global search query returns empty results', function () {
    $owner = User::factory()->create();
    $owner->assignRole('shop_owner');

    $this->actingAs($owner)
        ->getJson(route('global-search', ['q' => '   ']))
        ->assertOk()
        ->assertExactJson(['results' => []]);
});
