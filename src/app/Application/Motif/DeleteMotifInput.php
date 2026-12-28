<?php

namespace App\Application\Motif;

readonly class DeleteMotifInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $motifPublicId,
    ) {}
}
