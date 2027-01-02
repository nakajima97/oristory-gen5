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
        /** このラインに記録した登場・退場の件数。中の単位の分は含まない */
        public int $presenceChangeCount,
        /** このラインに記録した関係の変化の件数。中の単位の分は含まない */
        public int $relationshipChangeCount,
        public array $sequences,
    ) {}
}
