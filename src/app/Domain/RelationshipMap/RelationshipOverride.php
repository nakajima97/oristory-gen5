<?php

namespace App\Domain\RelationshipMap;

/**
 * 記録を打ち消した、中の単位の記録
 */
readonly class RelationshipOverride
{
    /**
     * @param  string|null  $label  関係の終わりなら null
     */
    public function __construct(
        public TimelineUnit $unit,
        public ?string $label,
    ) {}
}
