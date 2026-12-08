<?php

namespace App\Models;

use App\Enums\PaymentMethod;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $invoice_id
 * @property PaymentMethod $payment_method
 * @property string $amount
 * @property string|null $reference_no
 * @property string|null $finance_provider
 * @property int|null $emi_tenure_months
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Invoice $invoice
 */
#[Fillable([
    'invoice_id',
    'payment_method',
    'amount',
    'reference_no',
    'finance_provider',
    'emi_tenure_months',
])]
class InvoicePayment extends Model
{
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'payment_method' => PaymentMethod::class,
            'amount' => 'decimal:2',
            'emi_tenure_months' => 'integer',
        ];
    }

    /**
     * Parent invoice settled by this payment entry.
     *
     * @return BelongsTo<Invoice, $this>
     */
    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }
}
