<?php

namespace App\Domain\RelationshipMap;

readonly class RelationshipChange
{
    /**
     * @param  string|null  $label  関係の終わりなら null
     */
    public function __construct(
        public int $id,
        public RelationshipChangePublicId $publicId,
        public RelationshipDirection $direction,
        public Position $position,
        public ?string $label,
    ) {}
}
