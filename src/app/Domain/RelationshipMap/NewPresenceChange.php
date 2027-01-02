<?php

namespace App\Domain\RelationshipMap;

use App\Domain\Character\CharacterPublicId;

readonly class NewPresenceChange
{
    public function __construct(
        public PresenceChangePublicId $publicId,
        public int $storyId,
        public CharacterPublicId $characterPublicId,
        public Position $position,
        public PresenceChangeType $type,
    ) {}
}
