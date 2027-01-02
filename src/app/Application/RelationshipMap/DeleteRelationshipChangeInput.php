<?php

namespace App\Application\RelationshipMap;

readonly class DeleteRelationshipChangeInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $relationshipChangePublicId,
    ) {}
}
