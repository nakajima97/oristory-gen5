<?php

namespace App\Domain\RelationshipMap;

enum PresenceChangeType: string
{
    case Entrance = 'entrance';
    case Exit = 'exit';

    /**
     * この種類の記録を適用した直後に、人物が登場しているか
     */
    public function makesPresent(): bool
    {
        return $this === self::Entrance;
    }
}
