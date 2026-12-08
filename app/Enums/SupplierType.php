<?php

namespace App\Enums;

enum SupplierType: string
{
    case Distributor = 'distributor';
    case Wholesaler = 'wholesaler';
    case SpareParts = 'spare_parts';
    case UsedPhoneDealer = 'used_phone_dealer';

    public function label(): string
    {
        return match ($this) {
            self::Distributor => 'Distributor',
            self::Wholesaler => 'Wholesaler',
            self::SpareParts => 'Spare Parts',
            self::UsedPhoneDealer => 'Used Phone Dealer',
        };
    }
}
