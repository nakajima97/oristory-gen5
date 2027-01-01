<?php

namespace App\Data\Term;

use Spatie\LaravelData\Data;

class TermIndexPageData extends Data
{
    /**
     * @param  array<int, TermData>  $terms  追加した順
     */
    public function __construct(
        public TermStoryData $story,
        public array $terms,
    ) {}
}
