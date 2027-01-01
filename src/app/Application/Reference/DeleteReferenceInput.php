<?php

namespace App\Application\Reference;

readonly class DeleteReferenceInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $referencePublicId,
    ) {}
}
