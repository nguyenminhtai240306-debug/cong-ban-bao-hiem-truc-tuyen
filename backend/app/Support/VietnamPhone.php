<?php

namespace App\Support;

class VietnamPhone
{
    /**
     * Dau so 3 chu so hop le cua cac nha mang di dong Viet Nam:
     * Viettel: 032-039, 086, 096-098
     * VinaPhone: 081-085, 088, 091, 094
     * MobiFone: 070, 076-079, 089, 090, 093
     * Vietnamobile: 052, 056, 058, 092
     * Gmobile / ITelecom / Wintel / Reddi: 055, 059, 087, 099
     */
    public const REGEX = '/^(03[2-9]|05[25689]|07[06-9]|08[1-9]|09[0-9])\d{7}$/';

    public static function normalize(mixed $phone): ?string
    {
        if (! is_string($phone)) {
            return null;
        }

        $clean = preg_replace('/[\s.\-]+/', '', trim($phone));
        if ($clean === null || $clean === '') {
            return null;
        }

        // Ho tro nguoi dung nhap +84... -> doi ve 0...
        if (str_starts_with($clean, '+84')) {
            $clean = '0'.substr($clean, 3);
        } elseif (str_starts_with($clean, '84') && strlen($clean) === 11) {
            $clean = '0'.substr($clean, 2);
        }

        return $clean;
    }

    public static function isValid(?string $phone): bool
    {
        if ($phone === null) {
            return false;
        }

        return (bool) preg_match(self::REGEX, $phone);
    }
}
