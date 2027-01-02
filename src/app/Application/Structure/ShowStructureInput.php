<?php

namespace App\Application\Structure;

readonly class ShowStructureInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
    ) {}
}
