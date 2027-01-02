<?php

namespace App\Application\Structure;

readonly class SequenceOutput
{
    /**
     * @param  list<SceneOutput>  $scenes  時系列の順
     */
    public function __construct(
        public string $publicId,
        public string $summary,
        public ?string $detail,
        public array $scenes,
    ) {}
}
