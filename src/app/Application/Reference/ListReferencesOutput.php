<?php

namespace App\Application\Reference;

readonly class ListReferencesOutput
{
    /**
     * @param  list<ReferenceListItemOutput>  $references  追加した順
     */
    public function __construct(
        public string $storyPublicId,
        public string $storyTitle,
        public array $references,
    ) {}
}
