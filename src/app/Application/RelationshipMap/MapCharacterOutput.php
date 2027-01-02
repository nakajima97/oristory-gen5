<?php

namespace App\Application\RelationshipMap;

readonly class MapCharacterOutput
{
    public function __construct(
        public string $publicId,
        public string $name,
    ) {}
}
