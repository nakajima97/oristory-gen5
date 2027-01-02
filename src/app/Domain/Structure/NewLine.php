<?php

namespace App\Domain\Structure;

readonly class NewLine
{
    public function __construct(
        public StructureUnitPublicId $publicId,
        public int $storyId,
        public string $summary,
        public ?string $detail,
    ) {}
}
