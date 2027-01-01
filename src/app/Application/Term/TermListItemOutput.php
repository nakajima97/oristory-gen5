<?php

namespace App\Application\Term;

readonly class TermListItemOutput
{
    public function __construct(
        public string $publicId,
        public string $name,
        public ?string $reading,
        public ?string $description,
    ) {}
}
