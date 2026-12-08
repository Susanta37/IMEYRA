<?php

namespace App\Enums;

enum ImeiCondition: string
{
    case BrandNew = 'brand_new';
    case OpenBox = 'open_box';
    case UsedGradeA = 'used_grade_a';
    case UsedGradeB = 'used_grade_b';

    public function label(): string
    {
        return match ($this) {
            self::BrandNew => 'Brand New',
            self::OpenBox => 'Open Box',
            self::UsedGradeA => 'Used Grade A',
            self::UsedGradeB => 'Used Grade B',
        };
    }
}
