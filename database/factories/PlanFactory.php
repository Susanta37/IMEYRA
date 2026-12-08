<?php

namespace Database\Factories;

use App\Models\Plan;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Plan>
 */
class PlanFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->word().' '.fake()->word();

        return [
            'name' => Str::title($name),
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(100, 999),
            'price_monthly' => 1999,
            'price_yearly' => 1599,
            'max_shops' => 1,
            'monthly_import_limit' => 1,
            'requires_admin_approval' => false,
            'features' => [
                'IMEI & Serial Tracking',
                'GST POS Billing',
                'Digital Repair Job Cards',
            ],
            'is_active' => true,
        ];
    }

    public function trial(): static
    {
        return $this->state(fn (array $attributes) => [
            'price_monthly' => 0,
            'price_yearly' => 0,
            'monthly_import_limit' => 1,
            'requires_admin_approval' => true,
        ]);
    }

    public function unlimitedImports(): static
    {
        return $this->state(fn (array $attributes) => [
            'max_shops' => 10,
            'monthly_import_limit' => null,
        ]);
    }
}
