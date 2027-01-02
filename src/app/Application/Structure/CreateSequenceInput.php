<?php

namespace App\Application\Structure;

readonly class CreateSequenceInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $linePublicId,
        public string $summary,
        public ?string $detail,
    ) {}
}
