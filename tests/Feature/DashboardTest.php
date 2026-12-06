<?php

use App\Models\Shop;
use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users with an active shop can visit the dashboard', function () {
    $user = User::factory()->create();
    $shop = Shop::factory()->create(['owner_id' => $user->id]);
    $shop->users()->attach($user->id, ['role_in_shop' => 'owner', 'is_default' => true]);
    $user->forceFill(['current_shop_id' => $shop->id])->save();

    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
});
