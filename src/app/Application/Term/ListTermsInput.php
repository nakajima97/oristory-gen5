<?php

namespace App\Application\Term;

readonly class ListTermsInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
    ) {}
}
