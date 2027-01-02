<?php

namespace App\Application\Structure;

readonly class DeleteSequenceInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $sequencePublicId,
    ) {}
}
