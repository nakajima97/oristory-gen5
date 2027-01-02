<?php

namespace App\Data\RelationshipMap;

use Spatie\LaravelData\Data;

class RelationshipChangeData extends Data
{
    /**
     * @param  array<int, string>  $absentCharacterNames  関係が終わりの時点まで続いているのに、登場していないので図に表れない原因の人物。関係元、関係先の順
     */
    public function __construct(
        public string $publicId,
        public string $sourceName,
        public string $targetName,
        /** 関係の終わりなら null */
        public ?string $label,
        /** 今の順番で、直前の状態を変えているか */
        public bool $isEffective,
        /** 中の単位の記録が後から適用されて、位置の終わりの状態がこの記録と違うとき、その最後の記録。違わなければ null */
        public ?RelationshipOverrideData $overriddenBy,
        public array $absentCharacterNames,
    ) {}
}
