<?php

namespace App\Http\Controllers\Structure;

use App\Application\Structure\LineOutput;
use App\Application\Structure\SceneOutput;
use App\Application\Structure\SequenceOutput;
use App\Application\Structure\ShowStructureInput;
use App\Application\Structure\ShowStructureUseCase;
use App\Data\Structure\LineData;
use App\Data\Structure\SceneData;
use App\Data\Structure\SequenceData;
use App\Data\Structure\StructureShowPageData;
use App\Data\Structure\StructureStoryData;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StructureShowController extends Controller
{
    public function __invoke(Request $request, ShowStructureUseCase $showStructure, string $story): Response
    {
        $output = $showStructure->execute(new ShowStructureInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
        ));

        $page = new StructureShowPageData(
            story: new StructureStoryData(
                publicId: $output->storyPublicId,
                title: $output->storyTitle,
            ),
            lines: array_map($this->toLineData(...), $output->lines),
        );

        return Inertia::render('Structure/Show', $page->toArray());
    }

    private function toLineData(LineOutput $line): LineData
    {
        return new LineData(
            publicId: $line->publicId,
            summary: $line->summary,
            detail: $line->detail,
            presenceChangeCount: $line->presenceChangeCount,
            relationshipChangeCount: $line->relationshipChangeCount,
            sequences: array_map($this->toSequenceData(...), $line->sequences),
        );
    }

    private function toSequenceData(SequenceOutput $sequence): SequenceData
    {
        return new SequenceData(
            publicId: $sequence->publicId,
            summary: $sequence->summary,
            detail: $sequence->detail,
            presenceChangeCount: $sequence->presenceChangeCount,
            relationshipChangeCount: $sequence->relationshipChangeCount,
            scenes: array_map(
                fn (SceneOutput $scene): SceneData => new SceneData(
                    publicId: $scene->publicId,
                    summary: $scene->summary,
                    detail: $scene->detail,
                    presenceChangeCount: $scene->presenceChangeCount,
                    relationshipChangeCount: $scene->relationshipChangeCount,
                ),
                $sequence->scenes,
            ),
        );
    }
}
