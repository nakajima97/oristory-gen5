<?php

namespace App\Application\Motif;

readonly class UpdateMotifInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $motifPublicId,
        public string $name,
        public ?string $description,
    ) {}
}
