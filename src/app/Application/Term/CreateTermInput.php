<?php

namespace App\Application\Term;

readonly class CreateTermInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $name,
        public ?string $reading,
        public ?string $description,
    ) {}
}
