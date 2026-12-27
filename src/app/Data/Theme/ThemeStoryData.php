<?php

namespace App\Data\Theme;

use Spatie\LaravelData\Data;

class ThemeStoryData extends Data
{
    public function __construct(
        public string $publicId,
        public string $title,
    ) {}
}
