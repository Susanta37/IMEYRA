<?php

namespace App\Models;

use App\Enums\ImeiCondition;
use App\Enums\ImeiStatus;
use Database\Factories\ProductImeiUnitFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $shop_id
 * @property int $product_id
 * @property int|null $supplier_id
 * @property string|null $purchase_invoice_no
 * @property string $imei_1
 * @property string|null $imei_2
 * @property string|null $serial_number
 * @property string|null $color
 * @property string|null $ram_storage
 * @property ImeiCondition $condition
 * @property string $purchase_price
 * @property string $selling_price
 * @property int $warranty_months
 * @property ImeiStatus $status
 * @property Carbon $purchased_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Shop $shop
 * @property-read Product $product
 * @property-read Supplier|null $supplier
 */
#[Fillable([
    'shop_id',
    'product_id',
    'supplier_id',
    'purchase_invoice_no',
    'imei_1',
    'imei_2',
    'serial_number',
    'color',
    'ram_storage',
    'condition',
    'purchase_price',
    'selling_price',
    'warranty_months',
    'status',
    'purchased_at',
])]
class ProductImeiUnit extends Model
{
    /** @use HasFactory<ProductImeiUnitFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'condition' => ImeiCondition::class,
            'status' => ImeiStatus::class,
            'purchase_price' => 'decimal:2',
            'selling_price' => 'decimal:2',
            'warranty_months' => 'integer',
            'purchased_at' => 'date',
        ];
    }

    /**
     * Shop currently holding this handset unit.
     *
     * @return BelongsTo<Shop, $this>
     */
    public function shop(): BelongsTo
    {
        return $this->belongsTo(Shop::class);
    }

    /**
     * Catalog product definition for this IMEI unit.
     *
     * @return BelongsTo<Product, $this>
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Supplier from whom this unit was procured.
     *
     * @return BelongsTo<Supplier, $this>
     */
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }
}
