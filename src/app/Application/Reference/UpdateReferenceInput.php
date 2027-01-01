<?php

namespace App\Application\Reference;

readonly class UpdateReferenceInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $referencePublicId,
        public string $title,
        public ?string $author,
        public ?string $source,
        public ?string $memo,
    ) {}
}
