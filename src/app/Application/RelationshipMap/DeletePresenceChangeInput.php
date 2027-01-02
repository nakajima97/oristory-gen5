<?php

namespace App\Application\RelationshipMap;

readonly class DeletePresenceChangeInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $presenceChangePublicId,
    ) {}
}
