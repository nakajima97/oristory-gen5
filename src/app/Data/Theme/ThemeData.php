<?php

namespace App\Data\Theme;

use Spatie\LaravelData\Data;

/**
 * テーマがまだ無い作品では、どちらの項目も null
 */
class ThemeData extends Data
{
    public function __construct(
        /** 一言でのまとめ */
        public ?string $summary,
        /** 詳しい説明 */
        public ?string $description,
    ) {}
}
