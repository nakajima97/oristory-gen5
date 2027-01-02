<?php

namespace App\Application\Structure;

readonly class MoveSceneInput
{
    /**
     * @param  string|null  $afterPublicId  動かした後に、すぐ前に来るシーン。先頭へ動かすときは null
     */
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $scenePublicId,
        public string $destinationSequencePublicId,
        public ?string $afterPublicId,
    ) {}
}
