<?php

namespace App\Data\Structure;

use Spatie\LaravelData\Data;

class SequenceData extends Data
{
    /**
     * @param  array<int, SceneData>  $scenes  時系列の順
     */
    public function __construct(
        public string $publicId,
        public string $summary,
        /** 未記入なら null */
        public ?string $detail,
        /** このシークエンスに記録した登場・退場の件数。中のシーンの分は含まない */
        public int $presenceChangeCount,
        /** このシークエンスに記録した関係の変化の件数。中のシーンの分は含まない */
        public int $relationshipChangeCount,
        public array $scenes,
    ) {}
}
