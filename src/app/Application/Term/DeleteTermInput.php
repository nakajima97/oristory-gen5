<?php

namespace App\Application\Term;

readonly class DeleteTermInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $termPublicId,
    ) {}
}
