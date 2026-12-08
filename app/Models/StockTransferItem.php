<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $stock_transfer_id
 * @property int $product_id
 * @property int|null $product_imei_unit_id
 * @property int $quantity
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read StockTransfer $stockTransfer
 * @property-read Product $product
 * @property-read ProductImeiUnit|null $imeiUnit
 */
#[Fillable([
    'stock_transfer_id',
    'product_id',
    'product_imei_unit_id',
    'quantity',
])]
class StockTransferItem extends Model
{
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
        ];
    }

    /**
     * Parent stock transfer header.
     *
     * @return BelongsTo<StockTransfer, $this>
     */
    public function stockTransfer(): BelongsTo
    {
        return $this->belongsTo(StockTransfer::class);
    }

    /**
     * Catalog product transferred in this line item.
     *
     * @return BelongsTo<Product, $this>
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Specific serialized IMEI unit transferred, if tracked by IMEI.
     *
     * @return BelongsTo<ProductImeiUnit, $this>
     */
    public function imeiUnit(): BelongsTo
    {
        return $this->belongsTo(ProductImeiUnit::class, 'product_imei_unit_id');
    }
}
