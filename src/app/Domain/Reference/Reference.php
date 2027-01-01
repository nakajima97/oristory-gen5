<?php

namespace App\Domain\Reference;

readonly class Reference
{
    public function __construct(
        public ReferencePublicId $publicId,
        public int $storyId,
        public string $title,
        public ?string $author,
        public ?string $source,
        public ?string $memo,
    ) {}

    public function edit(string $title, ?string $author, ?string $source, ?string $memo): self
    {
        return new self(
            publicId: $this->publicId,
            storyId: $this->storyId,
            title: $title,
            author: $author,
            source: $source,
            memo: $memo,
        );
    }
}
