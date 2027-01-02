<?php

namespace App\Data\RelationshipMap;

use Spatie\LaravelData\Data;

class RelationshipMapLineData extends Data
{
    /**
     * @param  array<int, RelationshipMapSequenceData>  $sequences  時系列の順
     */
    public function __construct(
        public string $publicId,
        public string $summary,
        /** このラインに記録した登場・退場の件数。中の単位の分は含まない */
        public int $presenceChangeCount,
        /** このラインに記録した関係の変化の件数。中の単位の分は含まない */
        public int $relationshipChangeCount,
        public array $sequences,
    ) {}
}
