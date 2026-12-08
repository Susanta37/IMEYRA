<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $shop_id
 * @property int $user_id
 * @property string $file_name
 * @property int $products_created
 * @property int $imei_units_imported
 * @property int $sku_units_imported
 * @property int $rows_processed
 * @property string $status
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Shop $shop
 * @property-read User $user
 */
#[Fillable([
    'shop_id',
    'user_id',
    'file_name',
    'products_created',
    'imei_units_imported',
    'sku_units_imported',
    'rows_processed',
    'status',
])]
class InventoryImport extends Model
{
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'products_created' => 'integer',
            'imei_units_imported' => 'integer',
            'sku_units_imported' => 'integer',
            'rows_processed' => 'integer',
        ];
    }

    /**
     * Shop branch into which the Excel batch was imported.
     *
     * @return BelongsTo<Shop, $this>
     */
    public function shop(): BelongsTo
    {
        return $this->belongsTo(Shop::class);
    }

    /**
     * User who performed the import.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
