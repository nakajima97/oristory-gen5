<?php

namespace App\Data\RelationshipMap;

use Spatie\LaravelData\Data;

class RelationshipMapSequenceData extends Data
{
    /**
     * @param  array<int, RelationshipMapSceneData>  $scenes  時系列の順
     */
    public function __construct(
        public string $publicId,
        public string $summary,
        /** このシークエンスに記録した登場・退場の件数。中のシーンの分は含まない */
        public int $presenceChangeCount,
        /** このシークエンスに記録した関係の変化の件数。中のシーンの分は含まない */
        public int $relationshipChangeCount,
        public array $scenes,
    ) {}
}
