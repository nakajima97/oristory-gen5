<?php

namespace App\Http\Controllers\RelationshipMap;

use App\Application\RelationshipMap\EndedRelationshipOutput;
use App\Application\RelationshipMap\MapCharacterOutput;
use App\Application\RelationshipMap\PositionOutput;
use App\Application\RelationshipMap\PresenceChangeOutput;
use App\Application\RelationshipMap\PresentCharacterOutput;
use App\Application\RelationshipMap\RelationshipChangeOutput;
use App\Application\RelationshipMap\RelationshipOutput;
use App\Application\RelationshipMap\ShowRelationshipMapInput;
use App\Application\RelationshipMap\ShowRelationshipMapUseCase;
use App\Application\RelationshipMap\UnitOutput;
use App\Data\RelationshipMap\EndedRelationshipData;
use App\Data\RelationshipMap\PresenceChangeData;
use App\Data\RelationshipMap\PresenceChangeTypeData;
use App\Data\RelationshipMap\PresentCharacterData;
use App\Data\RelationshipMap\RelationshipChangeData;
use App\Data\RelationshipMap\RelationshipData;
use App\Data\RelationshipMap\RelationshipMapCharacterData;
use App\Data\RelationshipMap\RelationshipMapLineData;
use App\Data\RelationshipMap\RelationshipMapPositionData;
use App\Data\RelationshipMap\RelationshipMapSceneData;
use App\Data\RelationshipMap\RelationshipMapSequenceData;
use App\Data\RelationshipMap\RelationshipMapShowPageData;
use App\Data\RelationshipMap\RelationshipMapStoryData;
use App\Data\RelationshipMap\RelationshipOverrideData;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RelationshipMapShowController extends Controller
{
    public function __invoke(Request $request, ShowRelationshipMapUseCase $showRelationshipMap, string $story): Response
    {
        $position = $request->query('position');

        $output = $showRelationshipMap->execute(new ShowRelationshipMapInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
            // ?position[]= のような配列は、存在しない位置として扱う
            position: is_array($position) ? '' : $position,
        ));

        $page = new RelationshipMapShowPageData(
            story: new RelationshipMapStoryData(
                publicId: $output->storyPublicId,
                title: $output->storyTitle,
            ),
            lines: array_map($this->toLineData(...), $output->lines),
            startPresenceChangeCount: $output->startPresenceChangeCount,
            startRelationshipChangeCount: $output->startRelationshipChangeCount,
            selected: $this->toPositionData($output->selected),
            presentCharacters: array_map(
                fn (PresentCharacterOutput $character): PresentCharacterData => new PresentCharacterData(
                    publicId: $character->publicId,
                    name: $character->name,
                    enteredHere: $character->enteredHere,
                ),
                $output->presentCharacters,
            ),
            absentCharacters: array_map($this->toCharacterData(...), $output->absentCharacters),
            exitedCharacters: array_map($this->toCharacterData(...), $output->exitedCharacters),
            presenceChanges: array_map($this->toPresenceChangeData(...), $output->presenceChanges),
            relationships: array_map(
                fn (RelationshipOutput $relationship): RelationshipData => new RelationshipData(
                    sourcePublicId: $relationship->sourcePublicId,
                    targetPublicId: $relationship->targetPublicId,
                    label: $relationship->label,
                    changedHere: $relationship->changedHere,
                ),
                $output->relationships,
            ),
            hiddenRelationshipCount: $output->hiddenRelationshipCount,
            endedRelationships: array_map(
                fn (EndedRelationshipOutput $relationship): EndedRelationshipData => new EndedRelationshipData(
                    sourceName: $relationship->sourceName,
                    targetName: $relationship->targetName,
                    label: $relationship->label,
                ),
                $output->endedRelationships,
            ),
            relationshipChanges: array_map($this->toRelationshipChangeData(...), $output->relationshipChanges),
        );

        return Inertia::render('RelationshipMap/Show', $page->toArray());
    }

    private function toLineData(UnitOutput $line): RelationshipMapLineData
    {
        return new RelationshipMapLineData(
            publicId: $line->publicId,
            summary: $line->summary,
            presenceChangeCount: $line->presenceChangeCount,
            relationshipChangeCount: $line->relationshipChangeCount,
            sequences: array_map($this->toSequenceData(...), $line->children),
        );
    }

    private function toSequenceData(UnitOutput $sequence): RelationshipMapSequenceData
    {
        return new RelationshipMapSequenceData(
            publicId: $sequence->publicId,
            summary: $sequence->summary,
            presenceChangeCount: $sequence->presenceChangeCount,
            relationshipChangeCount: $sequence->relationshipChangeCount,
            scenes: array_map(
                fn (UnitOutput $scene): RelationshipMapSceneData => new RelationshipMapSceneData(
                    publicId: $scene->publicId,
                    summary: $scene->summary,
                    presenceChangeCount: $scene->presenceChangeCount,
                    relationshipChangeCount: $scene->relationshipChangeCount,
                ),
                $sequence->children,
            ),
        );
    }

    private function toPositionData(PositionOutput $position): RelationshipMapPositionData
    {
        return new RelationshipMapPositionData(
            position: $position->position,
            summary: $position->summary,
        );
    }

    private function toCharacterData(MapCharacterOutput $character): RelationshipMapCharacterData
    {
        return new RelationshipMapCharacterData(
            publicId: $character->publicId,
            name: $character->name,
        );
    }

    private function toPresenceChangeData(PresenceChangeOutput $change): PresenceChangeData
    {
        return new PresenceChangeData(
            publicId: $change->publicId,
            characterName: $change->characterName,
            type: PresenceChangeTypeData::from($change->type),
            isEffective: $change->isEffective,
            overriddenBy: $change->overriddenBy === null ? null : $this->toPositionData($change->overriddenBy),
        );
    }

    private function toRelationshipChangeData(RelationshipChangeOutput $change): RelationshipChangeData
    {
        return new RelationshipChangeData(
            publicId: $change->publicId,
            sourceName: $change->sourceName,
            targetName: $change->targetName,
            label: $change->label,
            isEffective: $change->isEffective,
            overriddenBy: $change->overriddenBy === null ? null : new RelationshipOverrideData(
                position: $this->toPositionData($change->overriddenBy->position),
                label: $change->overriddenBy->label,
            ),
            absentCharacterNames: $change->absentCharacterNames,
        );
    }
}
