<?php

namespace App\Enums;

enum ShopStatus: string
{
    case PendingApproval = 'pending_approval';
    case Active = 'active';
    case Suspended = 'suspended';
    case Rejected = 'rejected';

    public function label(): string
    {
        $appName = (string) config('app.name');

        return match ($this) {
            self::PendingApproval => "Pending {$appName} Approval",
            self::Active => 'Active',
            self::Suspended => 'Suspended',
            self::Rejected => 'Rejected',
        };
    }
}
