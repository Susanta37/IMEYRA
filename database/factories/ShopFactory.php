<?php

namespace Database\Factories;

use App\Enums\ShopStatus;
use App\Models\Plan;
use App\Models\Shop;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Shop>
 */
class ShopFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->company().' Mobiles';

        return [
            'owner_id' => User::factory(),
            'plan_id' => Plan::factory(),
            'name' => $name,
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(1000, 9999),
            'business_type' => 'both',
            'gst_number' => null,
            'phone' => '98'.fake()->numerify('########'),
            'address' => fake()->streetAddress(),
            'city' => fake()->city(),
            'status' => ShopStatus::Active,
            'approved_by' => null,
            'approved_at' => now(),
            'rejection_reason' => null,
        ];
    }

    public function pendingApproval(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => ShopStatus::PendingApproval,
            'approved_at' => null,
        ]);
    }

    public function rejected(string $reason = 'Incomplete GST verification details.'): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => ShopStatus::Rejected,
            'approved_at' => null,
            'rejection_reason' => $reason,
        ]);
    }

    public function suspended(string $reason = 'Subscription overdue.'): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => ShopStatus::Suspended,
            'rejection_reason' => $reason,
        ]);
    }
}
