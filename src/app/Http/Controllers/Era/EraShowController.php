<?php

namespace App\Http\Controllers\Era;

use App\Application\Era\ShowEraInput;
use App\Application\Era\ShowEraUseCase;
use App\Data\Era\EraData;
use App\Data\Era\EraShowPageData;
use App\Data\Era\EraStoryData;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EraShowController extends Controller
{
    public function __invoke(Request $request, ShowEraUseCase $showEra, string $story): Response
    {
        $output = $showEra->execute(new ShowEraInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
        ));

        $page = new EraShowPageData(
            story: new EraStoryData(
                publicId: $output->storyPublicId,
                title: $output->storyTitle,
            ),
            era: new EraData(
                description: $output->description,
            ),
        );

        return Inertia::render('Era/Show', $page->toArray());
    }
}
