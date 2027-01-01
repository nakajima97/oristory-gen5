<?php

namespace App\Data\Term;

use Spatie\LaravelData\Data;

class TermData extends Data
{
    public function __construct(
        public string $publicId,
        public string $name,
        /** 未記入なら null */
        public ?string $reading,
        /** 未記入なら null */
        public ?string $description,
    ) {}
}
