<?php

namespace App\Models;

use App\Enums\StockTransferStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $from_shop_id
 * @property int $to_shop_id
 * @property int $initiated_by
 * @property int|null $received_by
 * @property StockTransferStatus $status
 * @property string|null $notes
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Shop $fromShop
 * @property-read Shop $toShop
 * @property-read User $initiator
 * @property-read User|null $receiver
 */
#[Fillable([
    'from_shop_id',
    'to_shop_id',
    'initiated_by',
    'received_by',
    'status',
    'notes',
])]
class StockTransfer extends Model
{
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => StockTransferStatus::class,
        ];
    }

    /**
     * Source shop branch dispatching the stock.
     *
     * @return BelongsTo<Shop, $this>
     */
    public function fromShop(): BelongsTo
    {
        return $this->belongsTo(Shop::class, 'from_shop_id');
    }

    /**
     * Destination shop branch receiving the stock.
     *
     * @return BelongsTo<Shop, $this>
     */
    public function toShop(): BelongsTo
    {
        return $this->belongsTo(Shop::class, 'to_shop_id');
    }

    /**
     * User who created the transfer.
     *
     * @return BelongsTo<User, $this>
     */
    public function initiator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'initiated_by');
    }

    /**
     * User who confirmed receipt at the destination branch.
     *
     * @return BelongsTo<User, $this>
     */
    public function receiver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'received_by');
    }

    /**
     * Line items included in this transfer.
     *
     * @return HasMany<StockTransferItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(StockTransferItem::class);
    }
}
