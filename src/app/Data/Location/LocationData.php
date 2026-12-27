<?php

namespace App\Data\Location;

use Spatie\LaravelData\Data;

class LocationData extends Data
{
    public function __construct(
        public string $publicId,
        public string $name,
        /** 未記入なら null */
        public ?string $description,
    ) {}
}
