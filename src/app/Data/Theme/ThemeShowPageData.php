<?php

namespace App\Data\Theme;

use Spatie\LaravelData\Data;

class ThemeShowPageData extends Data
{
    public function __construct(
        public ThemeStoryData $story,
        public ThemeData $theme,
    ) {}
}
