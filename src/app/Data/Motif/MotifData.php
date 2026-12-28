<?php

namespace App\Data\Motif;

use Spatie\LaravelData\Data;

class MotifData extends Data
{
    public function __construct(
        public string $publicId,
        public string $name,
        /** 未記入なら null */
        public ?string $description,
    ) {}
}
