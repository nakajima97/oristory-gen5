<?php

namespace App\Application\Structure;

readonly class CreateLineInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $summary,
        public ?string $detail,
    ) {}
}
