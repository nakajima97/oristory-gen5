<?php

namespace App\Application\Structure;

readonly class DeleteLineInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $linePublicId,
    ) {}
}
