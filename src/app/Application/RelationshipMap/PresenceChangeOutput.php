<?php

namespace App\Application\RelationshipMap;

readonly class PresenceChangeOutput
{
    /**
     * @param  'entrance'|'exit'  $type
     */
    public function __construct(
        public string $publicId,
        public string $characterName,
        public string $type,
        public bool $isEffective,
        public ?PositionOutput $overriddenBy,
    ) {}
}
