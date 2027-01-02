<?php

namespace App\Domain\RelationshipMap;

readonly class Relationship
{
    public function __construct(
        public RelationshipDirection $direction,
        public string $label,
    ) {}
}
