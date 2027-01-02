<?php

namespace App\Domain\Structure;

readonly class NewSequence
{
    public function __construct(
        public StructureUnitPublicId $publicId,
        public int $storyId,
        public int $lineId,
        public string $summary,
        public ?string $detail,
    ) {}
}
