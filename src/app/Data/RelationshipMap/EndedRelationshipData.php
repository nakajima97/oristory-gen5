<?php

namespace App\Data\RelationshipMap;

use Spatie\LaravelData\Data;

class EndedRelationshipData extends Data
{
    public function __construct(
        public string $sourceName,
        public string $targetName,
        /** 選んだ位置が始まる前のラベル */
        public string $label,
    ) {}
}
