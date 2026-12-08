<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $invoice_id
 * @property int $product_id
 * @property int|null $product_imei_unit_id
 * @property string $product_name
 * @property string|null $imei_snapshot
 * @property string|null $hsn_code
 * @property int $quantity
 * @property string $unit_price
 * @property string $discount
 * @property string $gst_rate
 * @property string $tax_amount
 * @property string $line_total
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Invoice $invoice
 * @property-read Product $product
 * @property-read ProductImeiUnit|null $imeiUnit
 */
#[Fillable([
    'invoice_id',
    'product_id',
    'product_imei_unit_id',
    'product_name',
    'imei_snapshot',
    'hsn_code',
    'quantity',
    'unit_price',
    'discount',
    'gst_rate',
    'tax_amount',
    'line_total',
])]
class InvoiceItem extends Model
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
            'unit_price' => 'decimal:2',
            'discount' => 'decimal:2',
            'gst_rate' => 'decimal:2',
            'tax_amount' => 'decimal:2',
            'line_total' => 'decimal:2',
        ];
    }

    /**
     * Parent invoice header.
     *
     * @return BelongsTo<Invoice, $this>
     */
    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }

    /**
     * Catalog product referenced on this line.
     *
     * @return BelongsTo<Product, $this>
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Serialized handset unit sold on this line, if applicable.
     *
     * @return BelongsTo<ProductImeiUnit, $this>
     */
    public function imeiUnit(): BelongsTo
    {
        return $this->belongsTo(ProductImeiUnit::class, 'product_imei_unit_id');
    }
}
