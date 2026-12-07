<?php

use App\Models\User;
use Database\Seeders\RolePermissionAndAdminSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('landing page renders for guests with null auth user and active onboarding plans', function () {
    $this->seed(RolePermissionAndAdminSeeder::class);

    $response = $this->get(route('home'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('welcome')
        ->where('auth.user', null)
        ->has('plans', 3)
    );
});

test('landing page renders for authenticated shop users', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('home'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('welcome')
        ->where('auth.user.id', $user->id)
    );
});
