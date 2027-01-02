<?php

namespace App\Domain\RelationshipMap;

use App\Domain\Character\CharacterPublicId;

/**
 * 作品の構成と関係の変化の記録。状態は保存せず、今の構成の順番で記録を適用して求める
 */
readonly class RelationshipTimeline
{
    /** @var array<string, list<RelationshipChange>> キーが位置の値 */
    private array $changesByPosition;

    /**
     * @param  list<RelationshipChange>  $changes  記録した順
     */
    public function __construct(private Timeline $timeline, array $changes)
    {
        $changesByPosition = [];
        foreach ($changes as $change) {
            $changesByPosition[$change->position->value][] = $change;
        }
        $this->changesByPosition = $changesByPosition;
    }

    /**
     * @return list<RelationshipChange> 記録した順。中の単位の分は含まない
     */
    public function changesAt(TimelineUnit $unit): array
    {
        return $this->changesByPosition[$unit->position->value] ?? [];
    }

    /**
     * その単位の記録を適用する直前に続いている関係
     */
    public function relationshipsBefore(TimelineUnit $unit): Relationships
    {
        return Relationships::none()->apply($this->changesIn($this->timeline->unitsBefore($unit)));
    }

    /**
     * その単位と中の単位の記録をすべて適用し終えた時点で続いている関係
     */
    public function relationshipsAtEnd(TimelineUnit $unit): Relationships
    {
        return $this->relationshipsBefore($unit)->apply($this->changesIn([$unit, ...$unit->descendants()]));
    }

    /**
     * 今の順番で、直前の状態を変えているか
     */
    public function isEffective(TimelineUnit $unit, RelationshipChange $change): bool
    {
        return $this->relationshipsBefore($unit)->labelOf($change->direction) !== $change->label;
    }

    /**
     * 終わりの時点の状態が $change と違うとき、その向きの記録を最後に適用した中の単位の記録。違わなければ null
     */
    public function findOverride(TimelineUnit $unit, RelationshipChange $change): ?RelationshipOverride
    {
        foreach (array_reverse($unit->descendants()) as $descendant) {
            $last = $this->findChange($descendant, $change->direction);

            if ($last !== null) {
                return $last->label === $change->label ? null : new RelationshipOverride($descendant, $last->label);
            }
        }

        return null;
    }

    /**
     * $change の関係が終わりの時点まで続いているのに、図に表れない原因の人物
     *
     * @return list<CharacterPublicId> 関係元、関係先の順
     */
    public function findAbsentCharacters(TimelineUnit $unit, RelationshipChange $change, PresentCharacters $presentAtEnd): array
    {
        if ($change->label === null || $this->findOverride($unit, $change) !== null) {
            return [];
        }

        return array_values(array_filter(
            [$change->direction->source, $change->direction->target],
            fn (CharacterPublicId $publicId): bool => ! $presentAtEnd->contains($publicId),
        ));
    }

    /**
     * @param  string|null  $label  関係を終えるなら null
     */
    public function planRecording(TimelineUnit $unit, RelationshipDirection $direction, ?string $label): RelationshipRecordingPlan
    {
        $existing = $this->findChange($unit, $direction);

        if ($existing === null) {
            return new RelationshipRecordingPlan(changeToDelete: null, addsChange: true);
        }

        if ($existing->label === $label) {
            return new RelationshipRecordingPlan(changeToDelete: null, addsChange: false);
        }

        return new RelationshipRecordingPlan(
            changeToDelete: $existing,
            addsChange: $this->relationshipsBefore($unit)->labelOf($direction) !== $label,
        );
    }

    /**
     * @param  list<TimelineUnit>  $units
     * @return list<RelationshipChange>
     */
    private function changesIn(array $units): array
    {
        return array_merge(...array_map($this->changesAt(...), $units));
    }

    private function findChange(TimelineUnit $unit, RelationshipDirection $direction): ?RelationshipChange
    {
        foreach ($this->changesAt($unit) as $change) {
            if ($change->direction->equals($direction)) {
                return $change;
            }
        }

        return null;
    }
}
