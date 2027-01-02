<?php

namespace App\Application\RelationshipMap;

use App\Application\Character\CharacterListQueryService;
use App\Domain\Character\CharacterPublicId;
use App\Domain\RelationshipMap\PositionNotFoundException;
use App\Domain\RelationshipMap\PresenceChange;
use App\Domain\RelationshipMap\PresenceChangeRepository;
use App\Domain\RelationshipMap\PresenceTimeline;
use App\Domain\RelationshipMap\RelationshipChange;
use App\Domain\RelationshipMap\RelationshipChangeRepository;
use App\Domain\RelationshipMap\RelationshipTimeline;
use App\Domain\RelationshipMap\TimelineRepository;
use App\Domain\RelationshipMap\TimelineUnit;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class ShowRelationshipMapInteractor implements ShowRelationshipMapUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private TimelineRepository $timelines,
        private PresenceChangeRepository $presenceChanges,
        private RelationshipChangeRepository $relationshipChanges,
        private CharacterListQueryService $characters,
    ) {}

    public function execute(ShowRelationshipMapInput $input): ShowRelationshipMapOutput
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canView($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $timeline = $this->timelines->findByStoryId($story->id);
        $selected = $input->position === null ? $timeline->defaultUnit() : $timeline->findUnit($input->position);

        if ($selected === null) {
            throw new PositionNotFoundException;
        }

        $presence = new PresenceTimeline($timeline, $this->presenceChanges->findByStoryId($story->id));
        $relationships = new RelationshipTimeline($timeline, $this->relationshipChanges->findByStoryId($story->id));
        $before = $presence->presentBefore($selected);
        $atEnd = $presence->presentAtEnd($selected);
        $present = [];
        $absent = [];
        $exited = [];
        $names = [];
        $characterPublicIds = [];

        foreach ($this->characters->findByStoryId($story->id) as $character) {
            $publicId = new CharacterPublicId($character->publicId);
            $wasPresent = $before->contains($publicId);
            $names[$character->publicId] = $character->name;
            $characterPublicIds[] = $publicId;

            if ($atEnd->contains($publicId)) {
                $present[] = new PresentCharacterOutput($character->publicId, $character->name, enteredHere: ! $wasPresent);

                continue;
            }

            $output = new MapCharacterOutput($character->publicId, $character->name);
            $absent[] = $output;

            if ($wasPresent) {
                $exited[] = $output;
            }
        }

        $relationshipsBefore = $relationships->relationshipsBefore($selected);
        $relationshipsAtEnd = $relationships->relationshipsAtEnd($selected);
        $shown = [];
        $hiddenCount = 0;
        $ended = [];

        foreach ($relationshipsAtEnd->inOrderOf($characterPublicIds) as $relationship) {
            $direction = $relationship->direction;

            if (! $atEnd->contains($direction->source) || ! $atEnd->contains($direction->target)) {
                $hiddenCount++;

                continue;
            }

            $shown[] = new RelationshipOutput(
                sourcePublicId: $direction->source->value,
                targetPublicId: $direction->target->value,
                label: $relationship->label,
                changedHere: $relationshipsBefore->labelOf($direction) !== $relationship->label,
            );
        }

        foreach ($relationshipsBefore->inOrderOf($characterPublicIds) as $relationship) {
            if ($relationshipsAtEnd->labelOf($relationship->direction) === null) {
                $ended[] = new EndedRelationshipOutput(
                    sourceName: $names[$relationship->direction->source->value],
                    targetName: $names[$relationship->direction->target->value],
                    label: $relationship->label,
                );
            }
        }

        return new ShowRelationshipMapOutput(
            storyPublicId: $story->publicId->value,
            storyTitle: $story->title,
            lines: $this->toUnitOutputs($presence, $relationships, $timeline->lines),
            startPresenceChangeCount: count($presence->changesAt($timeline->start)),
            startRelationshipChangeCount: count($relationships->changesAt($timeline->start)),
            selected: $this->toPositionOutput($selected),
            presentCharacters: $present,
            absentCharacters: $absent,
            exitedCharacters: $exited,
            presenceChanges: array_map(
                function (PresenceChange $change) use ($presence, $selected, $names): PresenceChangeOutput {
                    $overriding = $presence->findOverridingUnit($selected, $change);

                    return new PresenceChangeOutput(
                        publicId: $change->publicId->value,
                        characterName: $names[$change->characterPublicId->value],
                        type: $change->type->value,
                        isEffective: $presence->isEffective($selected, $change),
                        overriddenBy: $overriding === null ? null : $this->toPositionOutput($overriding),
                    );
                },
                $presence->changesAt($selected),
            ),
            relationships: $shown,
            hiddenRelationshipCount: $hiddenCount,
            endedRelationships: $ended,
            relationshipChanges: array_map(
                function (RelationshipChange $change) use ($relationships, $selected, $atEnd, $names): RelationshipChangeOutput {
                    $override = $relationships->findOverride($selected, $change);

                    return new RelationshipChangeOutput(
                        publicId: $change->publicId->value,
                        sourceName: $names[$change->direction->source->value],
                        targetName: $names[$change->direction->target->value],
                        label: $change->label,
                        isEffective: $relationships->isEffective($selected, $change),
                        overriddenBy: $override === null ? null : new RelationshipOverrideOutput(
                            position: $this->toPositionOutput($override->unit),
                            label: $override->label,
                        ),
                        absentCharacterNames: array_map(
                            fn (CharacterPublicId $publicId): string => $names[$publicId->value],
                            $relationships->findAbsentCharacters($selected, $change, $atEnd),
                        ),
                    );
                },
                $relationships->changesAt($selected),
            ),
        );
    }

    /**
     * @param  list<TimelineUnit>  $units
     * @return list<UnitOutput>
     */
    private function toUnitOutputs(PresenceTimeline $presence, RelationshipTimeline $relationships, array $units): array
    {
        return array_map(fn (TimelineUnit $unit): UnitOutput => new UnitOutput(
            publicId: $unit->position->value,
            summary: (string) $unit->summary,
            presenceChangeCount: count($presence->changesAt($unit)),
            relationshipChangeCount: count($relationships->changesAt($unit)),
            children: $this->toUnitOutputs($presence, $relationships, $unit->children),
        ), $units);
    }

    private function toPositionOutput(TimelineUnit $unit): PositionOutput
    {
        return new PositionOutput($unit->position->value, $unit->summary);
    }
}
