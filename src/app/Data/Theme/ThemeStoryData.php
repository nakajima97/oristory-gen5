<?php

namespace App\Data\Theme;

use Spatie\LaravelData\Data;

class ThemeStoryData extends Data
{
    public function __construct(
        public int $id,
        public string $title,
    ) {}
}
