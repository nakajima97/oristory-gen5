<?php

namespace App\Application\RelationshipMap;

readonly class PositionOutput
{
    /**
     * @param  string|null  $summary  物語の始まりなら null
     */
    public function __construct(
        public string $position,
        public ?string $summary,
    ) {}
}
