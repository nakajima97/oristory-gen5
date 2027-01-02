<?php

namespace App\Data\RelationshipMap;

use Spatie\LaravelData\Data;

class RelationshipOverrideData extends Data
{
    public function __construct(
        /** この向きの関係の記録を最後に適用した、中の単位 */
        public RelationshipMapPositionData $position,
        /** その単位に記録したラベル。関係の終わりなら null */
        public ?string $label,
    ) {}
}
