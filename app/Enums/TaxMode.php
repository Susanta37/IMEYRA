<?php

namespace App\Enums;

enum TaxMode: string
{
    case Inclusive = 'inclusive';
    case Exclusive = 'exclusive';

    public function label(): string
    {
        return match ($this) {
            self::Inclusive => 'GST Inclusive',
            self::Exclusive => 'GST Exclusive',
        };
    }
}
