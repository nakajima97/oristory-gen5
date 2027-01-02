<?php

namespace App\Domain\RelationshipMap;

/**
 * 関係の変化を記録するために、消す記録と、新しい記録を付けるかどうか
 */
readonly class RelationshipRecordingPlan
{
    public function __construct(
        public ?RelationshipChange $changeToDelete,
        public bool $addsChange,
    ) {}
}
