<?php

namespace App\Application\Structure;

readonly class CreateSceneInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $sequencePublicId,
        public string $summary,
        public ?string $detail,
    ) {}
}
