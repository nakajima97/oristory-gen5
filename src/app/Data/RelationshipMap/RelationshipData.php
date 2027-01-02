<?php

namespace App\Data\RelationshipMap;

use Spatie\LaravelData\Data;

class RelationshipData extends Data
{
    public function __construct(
        public string $sourcePublicId,
        public string $targetPublicId,
        public string $label,
        /** 選んだ位置が始まる前には、この向きの関係がなかったか、ラベルが違ったか */
        public bool $changedHere,
    ) {}
}
