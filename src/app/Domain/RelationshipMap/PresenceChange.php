<?php

namespace App\Domain\RelationshipMap;

use App\Domain\Character\CharacterPublicId;

readonly class PresenceChange
{
    public function __construct(
        public int $id,
        public PresenceChangePublicId $publicId,
        public CharacterPublicId $characterPublicId,
        public Position $position,
        public PresenceChangeType $type,
    ) {}
}
