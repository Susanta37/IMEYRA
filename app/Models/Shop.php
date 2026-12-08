<?php

namespace App\Models;

use App\Enums\ShopStatus;
use Database\Factories\ShopFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\Pivot;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $owner_id
 * @property int $plan_id
 * @property string $name
 * @property string $slug
 * @property string $business_type
 * @property string|null $gst_number
 * @property string $phone
 * @property string $address
 * @property string $city
 * @property string $thermal_printer_size
 * @property string $invoice_prefix
 * @property ShopStatus $status
 * @property int|null $approved_by
 * @property Carbon|null $approved_at
 * @property string|null $rejection_reason
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User $owner
 * @property-read Plan $plan
 * @property-read User|null $approver
 */
#[Fillable([
    'owner_id',
    'plan_id',
    'name',
    'slug',
    'business_type',
    'gst_number',
    'phone',
    'address',
    'city',
    'thermal_printer_size',
    'invoice_prefix',
    'status',
    'approved_by',
    'approved_at',
    'rejection_reason',
])]
class Shop extends Model
{
    /** @use HasFactory<ShopFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => ShopStatus::class,
            'approved_at' => 'datetime',
        ];
    }

    /**
     * Primary owner of the shop.
     *
     * @return BelongsTo<User, $this>
     */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    /**
     * Subscription plan assigned to this shop.
     *
     * @return BelongsTo<Plan, $this>
     */
    public function plan(): BelongsTo
    {
        return $this->belongsTo(Plan::class);
    }

    /**
     * Super admin who approved this shop.
     *
     * @return BelongsTo<User, $this>
     */
    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    /**
     * All users with access to this shop via the shop_user pivot.
     *
     * @return BelongsToMany<User, $this, Pivot>
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'shop_user')
            ->withPivot(['role_in_shop', 'is_default'])
            ->withTimestamps();
    }

    public function isActive(): bool
    {
        return $this->status === ShopStatus::Active;
    }

    public function isPendingApproval(): bool
    {
        return $this->status === ShopStatus::PendingApproval;
    }

    /**
     * Suppliers registered for this shop branch.
     *
     * @return HasMany<Supplier, $this>
     */
    public function suppliers(): HasMany
    {
        return $this->hasMany(Supplier::class);
    }

    /**
     * Catalog products owned by this shop branch.
     *
     * @return HasMany<Product, $this>
     */
    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    /**
     * Serialized IMEI handset units currently held at this branch.
     *
     * @return HasMany<ProductImeiUnit, $this>
     */
    public function imeiUnits(): HasMany
    {
        return $this->hasMany(ProductImeiUnit::class);
    }

    /**
     * Stock transfers dispatched from this branch.
     *
     * @return HasMany<StockTransfer, $this>
     */
    public function outgoingTransfers(): HasMany
    {
        return $this->hasMany(StockTransfer::class, 'from_shop_id');
    }

    /**
     * Stock transfers destined for this branch.
     *
     * @return HasMany<StockTransfer, $this>
     */
    public function incomingTransfers(): HasMany
    {
        return $this->hasMany(StockTransfer::class, 'to_shop_id');
    }

    /**
     * Excel/CSV inventory imports executed for this branch.
     *
     * @return HasMany<InventoryImport, $this>
     */
    public function inventoryImports(): HasMany
    {
        return $this->hasMany(InventoryImport::class);
    }
}
