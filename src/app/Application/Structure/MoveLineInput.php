<?php

namespace App\Application\Structure;

readonly class MoveLineInput
{
    /**
     * @param  string|null  $afterPublicId  動かした後に、すぐ前に来るライン。先頭へ動かすときは null
     */
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $linePublicId,
        public ?string $afterPublicId,
    ) {}
}
