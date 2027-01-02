<?php

namespace App\Domain\Structure;

readonly class NewScene
{
    public function __construct(
        public StructureUnitPublicId $publicId,
        public int $storyId,
        public int $sequenceId,
        public string $summary,
        public ?string $detail,
    ) {}
}
