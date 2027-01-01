<?php

namespace App\Http\Controllers\Reference;

use App\Application\Reference\ListReferencesInput;
use App\Application\Reference\ListReferencesUseCase;
use App\Application\Reference\ReferenceListItemOutput;
use App\Data\Reference\ReferenceData;
use App\Data\Reference\ReferenceIndexPageData;
use App\Data\Reference\ReferenceStoryData;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReferenceIndexController extends Controller
{
    public function __invoke(Request $request, ListReferencesUseCase $listReferences, string $story): Response
    {
        $output = $listReferences->execute(new ListReferencesInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
        ));

        $page = new ReferenceIndexPageData(
            story: new ReferenceStoryData(
                publicId: $output->storyPublicId,
                title: $output->storyTitle,
            ),
            references: array_map(
                fn (ReferenceListItemOutput $reference): ReferenceData => new ReferenceData(
                    publicId: $reference->publicId,
                    title: $reference->title,
                    author: $reference->author,
                    source: $reference->source,
                    memo: $reference->memo,
                ),
                $output->references,
            ),
        );

        return Inertia::render('Reference/Index', $page->toArray());
    }
}
