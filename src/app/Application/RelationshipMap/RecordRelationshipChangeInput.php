<?php

namespace App\Application\RelationshipMap;

readonly class RecordRelationshipChangeInput
{
    /**
     * @param  string|null  $label  関係を終えるなら null
     */
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $position,
        public string $sourcePublicId,
        public string $targetPublicId,
        public ?string $label,
    ) {}
}
