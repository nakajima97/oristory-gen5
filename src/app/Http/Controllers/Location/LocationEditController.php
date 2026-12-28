<?php

namespace App\Http\Controllers\Location;

use App\Application\Location\ShowLocationInput;
use App\Application\Location\ShowLocationUseCase;
use App\Data\Location\LocationData;
use App\Data\Location\LocationEditPageData;
use App\Data\Location\LocationStoryData;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LocationEditController extends Controller
{
    public function __invoke(Request $request, ShowLocationUseCase $showLocation, string $story, string $location): Response
    {
        $output = $showLocation->execute(new ShowLocationInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
            locationPublicId: $location,
        ));

        $page = new LocationEditPageData(
            story: new LocationStoryData(
                publicId: $output->storyPublicId,
                title: $output->storyTitle,
            ),
            location: new LocationData(
                publicId: $output->locationPublicId,
                name: $output->name,
                description: $output->description,
            ),
        );

        return Inertia::render('Location/Edit', $page->toArray());
    }
}
