<?php

namespace Database\Factories;

use App\Models\Shop;
use App\Models\Supplier;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Supplier>
 */
class SupplierFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'shop_id' => Shop::factory(),
            'name' => fake()->name(),
            'company_name' => fake()->company().' Distributors',
            'phone' => '98'.fake()->numerify('########'),
            'gst_number' => null,
            'address' => fake()->streetAddress(),
            'opening_balance' => 0,
        ];
    }
}
