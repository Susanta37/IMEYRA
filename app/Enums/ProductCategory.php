<?php

namespace App\Enums;

enum ProductCategory: string
{
    case NewPhone = 'new_phone';
    case UsedPhone = 'used_phone';
    case Accessory = 'accessory';
    case SparePart = 'spare_part';

    public function label(): string
    {
        return match ($this) {
            self::NewPhone => 'New Phone',
            self::UsedPhone => 'Used Phone',
            self::Accessory => 'Accessory',
            self::SparePart => 'Spare Part',
        };
    }
}
