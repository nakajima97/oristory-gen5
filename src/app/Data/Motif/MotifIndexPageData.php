<?php

namespace App\Data\Motif;

use Spatie\LaravelData\Data;

class MotifIndexPageData extends Data
{
    /**
     * @param  array<int, MotifData>  $motifs  追加した順
     */
    public function __construct(
        public MotifStoryData $story,
        public array $motifs,
    ) {}
}
