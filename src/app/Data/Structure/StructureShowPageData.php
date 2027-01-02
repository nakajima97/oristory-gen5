<?php

namespace App\Data\Structure;

use Spatie\LaravelData\Data;

class StructureShowPageData extends Data
{
    /**
     * @param  array<int, LineData>  $lines  時系列の順
     */
    public function __construct(
        public StructureStoryData $story,
        public array $lines,
    ) {}
}
