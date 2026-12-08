<?php

namespace Database\Factories;

use App\Enums\ProductCategory;
use App\Enums\TrackingType;
use App\Models\Product;
use App\Models\Shop;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $brand = fake()->randomElement(['Apple', 'Samsung', 'OnePlus', 'Xiaomi']);
        $name = $brand.' '.fake()->bothify('Pro ##');

        return [
            'shop_id' => Shop::factory(),
            'name' => $name,
            'brand' => $brand,
            'model_number' => strtoupper(fake()->bothify('M-####')),
            'category' => ProductCategory::NewPhone,
            'tracking_type' => TrackingType::Imei,
            'sku_code' => strtoupper(Str::random(3)).'-'.fake()->unique()->numerify('#####'),
            'hsn_code' => '85171300',
            'gst_rate' => 18.00,
            'purchase_price' => 45000,
            'selling_price' => 52000,
            'min_stock_alert' => 3,
            'stock_quantity' => 0,
            'is_active' => true,
        ];
    }

    public function skuAccessory(): static
    {
        return $this->state(fn () => [
            'name' => '20W USB-C Adapter',
            'brand' => 'Apple',
            'category' => ProductCategory::Accessory,
            'tracking_type' => TrackingType::Sku,
            'hsn_code' => '85044090',
            'purchase_price' => 950,
            'selling_price' => 1900,
            'stock_quantity' => 12,
        ]);
    }
}
