<?php

namespace App\Data\Reference;

use Spatie\LaravelData\Data;

class ReferenceData extends Data
{
    public function __construct(
        public string $publicId,
        public string $title,
        /** 未記入なら null */
        public ?string $author,
        /** 未記入なら null */
        public ?string $source,
        /** 未記入なら null */
        public ?string $memo,
    ) {}
}
