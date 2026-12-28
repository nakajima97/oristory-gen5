<?php

namespace App\Domain\Motif;

readonly class Motif
{
    public function __construct(
        public MotifPublicId $publicId,
        public int $storyId,
        public string $name,
        public ?string $description,
    ) {}

    public function edit(string $name, ?string $description): self
    {
        return new self(
            publicId: $this->publicId,
            storyId: $this->storyId,
            name: $name,
            description: $description,
        );
    }
}
