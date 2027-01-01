<?php

namespace App\Application\Reference;

readonly class ReferenceListItemOutput
{
    public function __construct(
        public string $publicId,
        public string $title,
        public ?string $author,
        public ?string $source,
        public ?string $memo,
    ) {}
}
