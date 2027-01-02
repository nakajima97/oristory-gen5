<?php

namespace App\Application\RelationshipMap;

readonly class RelationshipOutput
{
    public function __construct(
        public string $sourcePublicId,
        public string $targetPublicId,
        public string $label,
        public bool $changedHere,
    ) {}
}
