<?php

namespace App\Domain\Term;

readonly class Term
{
    public function __construct(
        public TermPublicId $publicId,
        public int $storyId,
        public string $name,
        public ?string $reading,
        public ?string $description,
    ) {}

    public function edit(string $name, ?string $reading, ?string $description): self
    {
        return new self(
            publicId: $this->publicId,
            storyId: $this->storyId,
            name: $name,
            reading: $reading,
            description: $description,
        );
    }
}
