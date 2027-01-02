<?php

namespace App\Application\RelationshipMap;

use App\Application\Character\CharacterListQueryService;
use App\Domain\Character\CharacterPublicId;
use App\Domain\RelationshipMap\PositionNotFoundException;
use App\Domain\RelationshipMap\PresenceChange;
use App\Domain\RelationshipMap\PresenceChangeRepository;
use App\Domain\RelationshipMap\PresenceTimeline;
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
        private PresenceChangeRepository $presenceChanges,
        private CharacterListQueryService $characters,
    ) {}

    public function execute(ShowRelationshipMapInput $input): ShowRelationshipMapOutput
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canView($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $timeline = $this->presenceChanges->findTimeline($story->id);
        $selected = $input->position === null ? $timeline->defaultUnit() : $timeline->findUnit($input->position);

        if ($selected === null) {
            throw new PositionNotFoundException;
        }

        $before = $timeline->presentBefore($selected);
        $atEnd = $timeline->presentAtEnd($selected);
        $present = [];
        $absent = [];
        $exited = [];
        $names = [];

        foreach ($this->characters->findByStoryId($story->id) as $character) {
            $publicId = new CharacterPublicId($character->publicId);
            $wasPresent = $before->contains($publicId);
            $names[$character->publicId] = $character->name;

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

        return new ShowRelationshipMapOutput(
            storyPublicId: $story->publicId->value,
            storyTitle: $story->title,
            lines: $this->toUnitOutputs($timeline, $timeline->lines),
            startPresenceChangeCount: count($timeline->changesAt($timeline->start)),
            selected: $this->toPositionOutput($selected),
            presentCharacters: $present,
            absentCharacters: $absent,
            exitedCharacters: $exited,
            presenceChanges: array_map(
                function (PresenceChange $change) use ($timeline, $selected, $names): PresenceChangeOutput {
                    $overriding = $timeline->findOverridingUnit($selected, $change);

                    return new PresenceChangeOutput(
                        publicId: $change->publicId->value,
                        characterName: $names[$change->characterPublicId->value],
                        type: $change->type->value,
                        isEffective: $timeline->isEffective($selected, $change),
                        overriddenBy: $overriding === null ? null : $this->toPositionOutput($overriding),
                    );
                },
                $timeline->changesAt($selected),
            ),
        );
    }

    /**
     * @param  list<TimelineUnit>  $units
     * @return list<UnitOutput>
     */
    private function toUnitOutputs(PresenceTimeline $timeline, array $units): array
    {
        return array_map(fn (TimelineUnit $unit): UnitOutput => new UnitOutput(
            publicId: $unit->position->value,
            summary: (string) $unit->summary,
            presenceChangeCount: count($timeline->changesAt($unit)),
            children: $this->toUnitOutputs($timeline, $unit->children),
        ), $units);
    }

    private function toPositionOutput(TimelineUnit $unit): PositionOutput
    {
        return new PositionOutput($unit->position->value, $unit->summary);
    }
}
