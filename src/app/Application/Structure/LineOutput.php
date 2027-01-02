<?php

namespace App\Application\Structure;

readonly class LineOutput
{
    /**
     * @param  list<SequenceOutput>  $sequences  時系列の順
     */
    public function __construct(
        public string $publicId,
        public string $summary,
        public ?string $detail,
        public array $sequences,
    ) {}
}
