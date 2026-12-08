<?php

namespace App\Models;

use Database\Factories\PlanFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string $slug
 * @property int $price_monthly
 * @property int $price_yearly
 * @property int $max_shops
 * @property int|null $monthly_import_limit
 * @property bool $requires_admin_approval
 * @property array<int, string> $features
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'name',
    'slug',
    'price_monthly',
    'price_yearly',
    'max_shops',
    'monthly_import_limit',
    'requires_admin_approval',
    'features',
    'is_active',
])]
class Plan extends Model
{
    /** @use HasFactory<PlanFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price_monthly' => 'integer',
            'price_yearly' => 'integer',
            'max_shops' => 'integer',
            'monthly_import_limit' => 'integer',
            'requires_admin_approval' => 'boolean',
            'features' => 'array',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Shops subscribed to this plan.
     *
     * @return HasMany<Shop, $this>
     */
    public function shops(): HasMany
    {
        return $this->hasMany(Shop::class);
    }

    /**
     * Retrieve active SaaS plans ordered for shop onboarding and pricing widgets.
     *
     * @return Collection<int, Plan>
     */
    public static function activeForOnboarding(): Collection
    {
        return self::query()
            ->where('is_active', true)
            ->orderBy('price_monthly')
            ->get([
                'id',
                'name',
                'slug',
                'price_monthly',
                'price_yearly',
                'max_shops',
                'monthly_import_limit',
                'requires_admin_approval',
                'features',
            ]);
    }
}
