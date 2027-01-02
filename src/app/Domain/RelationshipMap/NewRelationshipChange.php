<?php

namespace App\Domain\RelationshipMap;

readonly class NewRelationshipChange
{
    /**
     * @param  string|null  $label  関係の終わりなら null
     */
    public function __construct(
        public RelationshipChangePublicId $publicId,
        public int $storyId,
        public RelationshipDirection $direction,
        public Position $position,
        public ?string $label,
    ) {}
}
