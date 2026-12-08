<?php

namespace Database\Factories;

use App\Enums\ImeiCondition;
use App\Enums\ImeiStatus;
use App\Models\Product;
use App\Models\ProductImeiUnit;
use App\Models\Shop;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProductImeiUnit>
 */
class ProductImeiUnitFactory extends Factory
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
            'product_id' => Product::factory(),
            'supplier_id' => null,
            'imei_1' => fake()->unique()->numerify('35#############'),
            'imei_2' => null,
            'serial_number' => strtoupper(fake()->bothify('SN#########')),
            'color' => fake()->randomElement(['Natural Titanium', 'Obsidian Black', 'Cobalt Violet']),
            'ram_storage' => fake()->randomElement(['8GB / 128GB', '8GB / 256GB', '12GB / 256GB']),
            'condition' => ImeiCondition::BrandNew,
            'purchase_price' => 45000,
            'selling_price' => 52000,
            'warranty_months' => 12,
            'status' => ImeiStatus::InStock,
            'purchased_at' => now()->toDateString(),
        ];
    }
}
