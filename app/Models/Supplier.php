<?php

namespace App\Models;

use App\Enums\SupplierType;
use Database\Factories\SupplierFactory;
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
 * @property string|null $company_name
 * @property string $phone
 * @property string|null $email
 * @property string|null $gst_number
 * @property SupplierType $supplier_type
 * @property string|null $city
 * @property string|null $address
 * @property string $opening_balance
 * @property string|null $notes
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Shop $shop
 */
#[Fillable([
    'shop_id',
    'name',
    'company_name',
    'phone',
    'email',
    'gst_number',
    'supplier_type',
    'city',
    'address',
    'opening_balance',
    'notes',
    'is_active',
])]
class Supplier extends Model
{
    /** @use HasFactory<SupplierFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'supplier_type' => SupplierType::class,
            'opening_balance' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Shop branch that manages this supplier.
     *
     * @return BelongsTo<Shop, $this>
     */
    public function shop(): BelongsTo
    {
        return $this->belongsTo(Shop::class);
    }

    /**
     * IMEI handset units procured from this supplier.
     *
     * @return HasMany<ProductImeiUnit, $this>
     */
    public function imeiUnits(): HasMany
    {
        return $this->hasMany(ProductImeiUnit::class);
    }

    /**
     * Bulk and serialized stock movements attributed to this supplier.
     *
     * @return HasMany<StockMovement, $this>
     */
    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class);
    }
}
