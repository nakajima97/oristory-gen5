<?php

namespace App\Data\Motif;

use Spatie\LaravelData\Data;

class MotifStoryData extends Data
{
    public function __construct(
        public string $publicId,
        public string $title,
    ) {}
}
