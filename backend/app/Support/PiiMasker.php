<?php

namespace App\Support;

class PiiMasker
{
    /**
     * Che ten chu hop dong: "Lê Minh Khoa" -> "Lê M*** K***"
     */
    public static function maskName(?string $name): string
    {
        $clean = trim((string) $name);
        if ($clean === '') {
            return '***';
        }

        $parts = preg_split('/\s+/u', $clean) ?: [];
        if (count($parts) === 1) {
            $first = mb_substr($parts[0], 0, 1);

            return $first.'***';
        }

        $masked = [$parts[0]];
        for ($i = 1; $i < count($parts); $i++) {
            $firstChar = mb_substr($parts[$i], 0, 1);
            $masked[] = $firstChar.'***';
        }

        return implode(' ', $masked);
    }

    /**
     * Che so dien thoai: "0912345678" -> "09** *** *78"
     */
    public static function maskPhone(?string $phone): string
    {
        $digits = preg_replace('/\D+/', '', (string) $phone) ?: '';
        $len = strlen($digits);

        if ($len < 4) {
            return '****';
        }

        $prefix = substr($digits, 0, 2);
        $suffix = substr($digits, -2);

        return "{$prefix}** *** *{$suffix}";
    }

    /**
     * Che bien so xe: "59X1-234.56" -> "59X1-***.56"
     */
    public static function maskPlate(?string $plate): string
    {
        $clean = mb_strtoupper(trim((string) $plate));
        if ($clean === '' || $clean === 'CHƯA CẤP') {
            return 'CHƯA CẤP';
        }

        if (str_contains($clean, '-')) {
            [$prefix, $rest] = explode('-', $clean, 2);
            $restLen = mb_strlen($rest);
            if ($restLen <= 2) {
                return "{$prefix}-***";
            }
            $tail = mb_substr($rest, -2);
            $hasDot = str_contains($rest, '.');

            return $hasDot ? "{$prefix}-***.{$tail}" : "{$prefix}-***{$tail}";
        }

        $len = mb_strlen($clean);
        if ($len <= 4) {
            return '***'.mb_substr($clean, -2);
        }

        return mb_substr($clean, 0, 3).'***'.mb_substr($clean, -2);
    }
}
