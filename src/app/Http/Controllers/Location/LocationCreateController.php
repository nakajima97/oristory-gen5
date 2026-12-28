<?php

namespace App\Http\Controllers\Location;

use App\Application\Story\ShowStoryInput;
use App\Application\Story\ShowStoryUseCase;
use App\Data\Location\LocationCreatePageData;
use App\Data\Location\LocationStoryData;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LocationCreateController extends Controller
{
    public function __invoke(Request $request, ShowStoryUseCase $showStory, string $story): Response
    {
        $output = $showStory->execute(new ShowStoryInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            publicId: $story,
        ));

        $page = new LocationCreatePageData(
            story: new LocationStoryData(
                publicId: $output->publicId,
                title: $output->title,
            ),
        );

        return Inertia::render('Location/Create', $page->toArray());
    }
}
