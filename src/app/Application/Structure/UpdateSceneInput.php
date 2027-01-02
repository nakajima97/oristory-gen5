<?php

namespace App\Application\Structure;

readonly class UpdateSceneInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $scenePublicId,
        public string $summary,
        public ?string $detail,
    ) {}
}
