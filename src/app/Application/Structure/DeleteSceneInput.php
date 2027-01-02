<?php

namespace App\Application\Structure;

readonly class DeleteSceneInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $scenePublicId,
    ) {}
}
