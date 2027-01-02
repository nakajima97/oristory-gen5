<?php

namespace App\Application\Structure;

readonly class ShowStructureOutput
{
    /**
     * @param  list<LineOutput>  $lines  時系列の順
     */
    public function __construct(
        public string $storyPublicId,
        public string $storyTitle,
        public array $lines,
    ) {}
}
