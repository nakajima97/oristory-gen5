<?php

namespace App\Data\RelationshipMap;

use Spatie\LaravelData\Data;

class PresenceChangeData extends Data
{
    public function __construct(
        public string $publicId,
        public string $characterName,
        public PresenceChangeTypeData $type,
        /** 今の順番で、直前の状態を変えているか */
        public bool $isEffective,
        /** 中の単位の記録が後から適用されて、位置の終わりの状態がこの記録と逆になるとき、その最後の単位。ならなければ null */
        public ?RelationshipMapPositionData $overriddenBy,
    ) {}
}
