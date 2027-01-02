<?php

namespace App\Application\RelationshipMap;

readonly class ShowRelationshipMapInput
{
    /**
     * @param  string|null  $position  指定がなければ null
     */
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public ?string $position,
    ) {}
}
