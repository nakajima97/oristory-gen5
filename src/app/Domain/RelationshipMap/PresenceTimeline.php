<?php

namespace App\Domain\RelationshipMap;

use App\Domain\Character\CharacterPublicId;

/**
 * 作品の構成と登場・退場の記録。状態は保存せず、今の構成の順番で記録を適用して求める
 */
readonly class PresenceTimeline
{
    public TimelineUnit $start;

    /** @var list<TimelineUnit> 記録を適用する順 */
    private array $units;

    /** @var array<string, list<PresenceChange>> キーが位置の値 */
    private array $changesByPosition;

    /**
     * @param  list<TimelineUnit>  $lines  時系列の順
     * @param  list<PresenceChange>  $changes  記録した順
     */
    public function __construct(public array $lines, array $changes)
    {
        $this->start = new TimelineUnit(Position::start(), null, []);

        $units = [$this->start];
        foreach ($lines as $line) {
            array_push($units, $line, ...$line->descendants());
        }
        $this->units = $units;

        $changesByPosition = [];
        foreach ($changes as $change) {
            $changesByPosition[$change->position->value][] = $change;
        }
        $this->changesByPosition = $changesByPosition;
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
     * @return list<PresenceChange> 記録した順。中の単位の分は含まない
     */
    public function changesAt(TimelineUnit $unit): array
    {
        return $this->changesByPosition[$unit->position->value] ?? [];
    }

    /**
     * その単位の記録を適用する直前に登場している人物
     */
    public function presentBefore(TimelineUnit $unit): PresentCharacters
    {
        $changes = [];

        foreach ($this->units as $earlier) {
            if ($earlier->position->value === $unit->position->value) {
                break;
            }
            array_push($changes, ...$this->changesAt($earlier));
        }

        return PresentCharacters::none()->apply($changes);
    }

    /**
     * その単位と中の単位の記録をすべて適用し終えた時点で登場している人物
     */
    public function presentAtEnd(TimelineUnit $unit): PresentCharacters
    {
        $changes = $this->changesAt($unit);

        foreach ($unit->descendants() as $descendant) {
            array_push($changes, ...$this->changesAt($descendant));
        }

        return $this->presentBefore($unit)->apply($changes);
    }

    /**
     * 今の順番で、直前の状態を変えているか
     */
    public function isEffective(TimelineUnit $unit, PresenceChange $change): bool
    {
        return $this->presentBefore($unit)->contains($change->characterPublicId) !== $change->type->makesPresent();
    }

    /**
     * 終わりの時点の状態が $change と逆になるとき、その人物の記録を最後に適用した中の単位。逆にならなければ null
     */
    public function findOverridingUnit(TimelineUnit $unit, PresenceChange $change): ?TimelineUnit
    {
        foreach (array_reverse($unit->descendants()) as $descendant) {
            $last = $this->findChange($descendant, $change->characterPublicId);

            if ($last !== null) {
                return $last->type === $change->type ? null : $descendant;
            }
        }

        return null;
    }

    public function planRecording(TimelineUnit $unit, CharacterPublicId $characterPublicId, PresenceChangeType $type): RecordingPlan
    {
        $existing = $this->findChange($unit, $characterPublicId);

        if ($existing === null) {
            return new RecordingPlan(changeToDelete: null, addsChange: true);
        }

        if ($existing->type === $type) {
            return new RecordingPlan(changeToDelete: null, addsChange: false);
        }

        return new RecordingPlan(
            changeToDelete: $existing,
            addsChange: $this->presentBefore($unit)->contains($characterPublicId) !== $type->makesPresent(),
        );
    }

    private function findChange(TimelineUnit $unit, CharacterPublicId $characterPublicId): ?PresenceChange
    {
        foreach ($this->changesAt($unit) as $change) {
            if ($change->characterPublicId->value === $characterPublicId->value) {
                return $change;
            }
        }

        return null;
    }
}
