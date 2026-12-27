<?php

namespace App\Data\Era;

use Spatie\LaravelData\Data;

/**
 * 時代背景がまだ無い作品では、description が null
 */
class EraData extends Data
{
    public function __construct(
        /** 説明 */
        public ?string $description,
    ) {}
}
