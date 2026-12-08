<?php

namespace App\Enums;

enum TrackingType: string
{
    case Imei = 'imei';
    case Sku = 'sku';

    public function label(): string
    {
        return match ($this) {
            self::Imei => 'IMEI Serialized',
            self::Sku => 'Bulk SKU',
        };
    }
}
