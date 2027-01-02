<?php

namespace App\Application\Structure;

readonly class UpdateSequenceInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $sequencePublicId,
        public string $summary,
        public ?string $detail,
    ) {}
}
