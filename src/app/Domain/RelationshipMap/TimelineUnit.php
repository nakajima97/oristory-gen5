<?php

namespace App\Domain\RelationshipMap;

readonly class TimelineUnit
{
    /**
     * @param  string|null  $summary  物語の始まりなら null
     * @param  list<TimelineUnit>  $children  時系列の順
     */
    public function __construct(
        public Position $position,
        public ?string $summary,
        public array $children,
    ) {}

    /**
     * @return list<TimelineUnit> 中の単位すべて。記録を適用する順（親が先、中の単位が後）
     */
    public function descendants(): array
    {
        $units = [];

        foreach ($this->children as $child) {
            array_push($units, $child, ...$child->descendants());
        }

        return $units;
    }
}
