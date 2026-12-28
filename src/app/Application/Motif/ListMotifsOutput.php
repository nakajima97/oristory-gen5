<?php

namespace App\Application\Motif;

readonly class ListMotifsOutput
{
    /**
     * @param  list<MotifListItemOutput>  $motifs  追加した順
     */
    public function __construct(
        public string $storyPublicId,
        public string $storyTitle,
        public array $motifs,
    ) {}
}
