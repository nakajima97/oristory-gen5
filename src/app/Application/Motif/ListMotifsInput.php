<?php

namespace App\Application\Motif;

readonly class ListMotifsInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
    ) {}
}
