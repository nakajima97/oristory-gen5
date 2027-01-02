<?php

namespace App\Data\RelationshipMap;

use Spatie\LaravelData\Data;

class RelationshipMapPositionData extends Data
{
    public function __construct(
        /** ライン・シークエンス・シーンの公開 ID。物語の始まりなら start */
        public string $position,
        /** 物語の始まりなら null */
        public ?string $summary,
    ) {}
}
