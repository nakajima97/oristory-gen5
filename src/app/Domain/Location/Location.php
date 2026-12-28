<?php

namespace App\Domain\Location;

readonly class Location
{
    public function __construct(
        public int $id,
        public LocationPublicId $publicId,
        public int $storyId,
        public string $name,
        public ?string $description,
    ) {}

    public function edit(string $name, ?string $description): self
    {
        return new self(
            id: $this->id,
            publicId: $this->publicId,
            storyId: $this->storyId,
            name: $name,
            description: $description,
        );
    }
}
