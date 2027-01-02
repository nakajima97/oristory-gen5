<?php

namespace App\Data\Structure;

use Spatie\LaravelData\Data;

class LineData extends Data
{
    /**
     * @param  array<int, SequenceData>  $sequences  時系列の順
     */
    public function __construct(
        public string $publicId,
        public string $summary,
        /** 未記入なら null */
        public ?string $detail,
        public array $sequences,
    ) {}
}
