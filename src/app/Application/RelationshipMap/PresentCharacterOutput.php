<?php

namespace App\Application\RelationshipMap;

readonly class PresentCharacterOutput
{
    public function __construct(
        public string $publicId,
        public string $name,
        public bool $enteredHere,
    ) {}
}
