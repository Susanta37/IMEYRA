<?php

namespace App\Enums;

enum ImeiStatus: string
{
    case InStock = 'in_stock';
    case Sold = 'sold';
    case InTransfer = 'in_transfer';
    case Reserved = 'reserved';
    case RmaDefective = 'rma_defective';

    public function label(): string
    {
        return match ($this) {
            self::InStock => 'In Stock',
            self::Sold => 'Sold',
            self::InTransfer => 'In Transfer',
            self::Reserved => 'Reserved',
            self::RmaDefective => 'RMA / Defective',
        };
    }
}
