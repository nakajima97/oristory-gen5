<?php

namespace App\Domain\RelationshipMap;

/**
 * 物語の始まりと構成の単位を、記録を適用する順に並べたもの
 */
readonly class Timeline
{
    public TimelineUnit $start;

    /** @var list<TimelineUnit> 記録を適用する順 */
    private array $units;

    /**
     * @param  list<TimelineUnit>  $lines  時系列の順
     */
    public function __construct(public array $lines)
    {
        $this->start = new TimelineUnit(Position::start(), null, []);

        $units = [$this->start];
        foreach ($lines as $line) {
            array_push($units, $line, ...$line->descendants());
        }
        $this->units = $units;
    }

    /**
     * 位置を指定しないときに選ぶ単位
     */
    public function defaultUnit(): TimelineUnit
    {
        return $this->lines[0] ?? $this->start;
    }

    public function findUnit(string $position): ?TimelineUnit
    {
        foreach ($this->units as $unit) {
            if ($unit->position->value === $position) {
                return $unit;
            }
        }

        return null;
    }

    /**
     * @return list<TimelineUnit> その単位より先に記録を適用する単位。適用する順
     */
    public function unitsBefore(TimelineUnit $unit): array
    {
        $units = [];

        foreach ($this->units as $earlier) {
            if ($earlier->position->value === $unit->position->value) {
                break;
            }
            $units[] = $earlier;
        }

        return $units;
    }
}
