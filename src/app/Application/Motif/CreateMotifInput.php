<?php

namespace App\Application\Motif;

readonly class CreateMotifInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $name,
        public ?string $description,
    ) {}
}
