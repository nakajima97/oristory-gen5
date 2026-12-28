<?php

namespace App\Data\Location;

use Spatie\LaravelData\Data;

class LocationListItemData extends Data
{
    public function __construct(
        public string $publicId,
        public string $name,
        /** 説明の先頭 300 文字。未記入なら null */
        public ?string $descriptionExcerpt,
    ) {}
}
