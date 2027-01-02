<?php

namespace App\Application\Structure;

readonly class MoveSequenceInput
{
    /**
     * @param  string|null  $afterPublicId  動かした後に、すぐ前に来るシークエンス。先頭へ動かすときは null
     */
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $sequencePublicId,
        public string $destinationLinePublicId,
        public ?string $afterPublicId,
    ) {}
}
