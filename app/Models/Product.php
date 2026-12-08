<?php

namespace App\Models;

use App\Enums\ImeiStatus;
use App\Enums\ProductCategory;
use App\Enums\TrackingType;
use Database\Factories\ProductFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $shop_id
 * @property string $name
 * @property string $brand
 * @property string|null $model_number
 * @property ProductCategory $category
 * @property TrackingType $tracking_type
 * @property string $sku_code
 * @property string|null $hsn_code
 * @property string $gst_rate
 * @property string $purchase_price
 * @property string $selling_price
 * @property int $min_stock_alert
 * @property int $stock_quantity
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Shop $shop
 */
#[Fillable([
    'shop_id',
    'name',
    'brand',
    'model_number',
    'category',
    'tracking_type',
    'sku_code',
    'hsn_code',
    'gst_rate',
    'purchase_price',
    'selling_price',
    'min_stock_alert',
    'stock_quantity',
    'is_active',
])]
class Product extends Model
{
    /** @use HasFactory<ProductFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'category' => ProductCategory::class,
            'tracking_type' => TrackingType::class,
            'gst_rate' => 'decimal:2',
            'purchase_price' => 'decimal:2',
            'selling_price' => 'decimal:2',
            'min_stock_alert' => 'integer',
            'stock_quantity' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Shop branch owning this catalog item.
     *
     * @return BelongsTo<Shop, $this>
     */
    public function shop(): BelongsTo
    {
        return $this->belongsTo(Shop::class);
    }

    /**
     * Serialized IMEI units linked to this product model.
     *
     * @return HasMany<ProductImeiUnit, $this>
     */
    public function imeiUnits(): HasMany
    {
        return $this->hasMany(ProductImeiUnit::class);
    }

    /**
     * In-stock IMEI units belonging to this product.
     *
     * @return HasMany<ProductImeiUnit, $this>
     */
    public function inStockImeiUnits(): HasMany
    {
        return $this->hasMany(ProductImeiUnit::class)
            ->where('status', ImeiStatus::InStock);
    }

    /**
     * Transfer line items referencing this product.
     *
     * @return HasMany<StockTransferItem, $this>
     */
    public function transferItems(): HasMany
    {
        return $this->hasMany(StockTransferItem::class);
    }

    /**
     * Stock movements logged for this catalog item.
     *
     * @return HasMany<StockMovement, $this>
     */
    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class);
    }

    /**
     * Synchronize stock_quantity directly from in_stock IMEI units count.
     */
    public function syncImeiStockQuantity(): void
    {
        if ($this->tracking_type !== TrackingType::Imei) {
            return;
        }

        $count = $this->imeiUnits()
            ->where('shop_id', $this->shop_id)
            ->where('status', ImeiStatus::InStock)
            ->count();

        $this->forceFill(['stock_quantity' => $count])->save();
    }
}
