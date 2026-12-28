<?php

namespace App\Application\Motif;

readonly class MotifListItemOutput
{
    public function __construct(
        public string $publicId,
        public string $name,
        public ?string $description,
    ) {}
}
