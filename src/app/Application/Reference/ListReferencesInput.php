<?php

namespace App\Application\Reference;

readonly class ListReferencesInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
    ) {}
}
