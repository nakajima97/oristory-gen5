<?php

namespace App\Application\Term;

readonly class ListTermsOutput
{
    /**
     * @param  list<TermListItemOutput>  $terms  追加した順
     */
    public function __construct(
        public string $storyPublicId,
        public string $storyTitle,
        public array $terms,
    ) {}
}
