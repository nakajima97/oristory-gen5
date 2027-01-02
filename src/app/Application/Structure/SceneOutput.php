<?php

namespace App\Application\Structure;

readonly class SceneOutput
{
    public function __construct(
        public string $publicId,
        public string $summary,
        public ?string $detail,
        public int $presenceChangeCount,
        public int $relationshipChangeCount,
    ) {}
}
