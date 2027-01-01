<?php

namespace App\Application\Term;

readonly class UpdateTermInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $termPublicId,
        public string $name,
        public ?string $reading,
        public ?string $description,
    ) {}
}
