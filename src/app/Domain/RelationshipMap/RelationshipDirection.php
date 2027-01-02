<?php

namespace App\Domain\RelationshipMap;

use App\Domain\Character\CharacterPublicId;
use InvalidArgumentException;

/**
 * 関係の向き。A → B と B → A は別のもの
 */
readonly class RelationshipDirection
{
    public function __construct(
        public CharacterPublicId $source,
        public CharacterPublicId $target,
    ) {
        if ($source->value === $target->value) {
            throw new InvalidArgumentException('関係元と関係先は別の人物');
        }
    }

    public function equals(self $other): bool
    {
        return $this->source->value === $other->source->value && $this->target->value === $other->target->value;
    }
}
