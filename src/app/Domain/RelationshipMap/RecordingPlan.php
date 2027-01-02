<?php

namespace App\Domain\RelationshipMap;

/**
 * 1 人の登場・退場を記録するために、消す記録と、新しい記録を付けるかどうか
 */
readonly class RecordingPlan
{
    public function __construct(
        public ?PresenceChange $changeToDelete,
        public bool $addsChange,
    ) {}
}
