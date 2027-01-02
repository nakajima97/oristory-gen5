<?php

namespace App\Application\RelationshipMap;

readonly class RelationshipOverrideOutput
{
    /**
     * @param  string|null  $label  関係の終わりなら null
     */
    public function __construct(
        public PositionOutput $position,
        public ?string $label,
    ) {}
}
