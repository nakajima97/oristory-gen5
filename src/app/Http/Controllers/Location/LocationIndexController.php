<?php

namespace App\Http\Controllers\Location;

use App\Application\Location\ListLocationsInput;
use App\Application\Location\ListLocationsUseCase;
use App\Application\Location\LocationListItemOutput;
use App\Data\Location\LocationIndexPageData;
use App\Data\Location\LocationListItemData;
use App\Data\Location\LocationStoryData;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LocationIndexController extends Controller
{
    public function __invoke(Request $request, ListLocationsUseCase $listLocations, string $story): Response
    {
        $output = $listLocations->execute(new ListLocationsInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
        ));

        $page = new LocationIndexPageData(
            story: new LocationStoryData(
                publicId: $output->storyPublicId,
                title: $output->storyTitle,
            ),
            locations: array_map(
                fn (LocationListItemOutput $location): LocationListItemData => new LocationListItemData(
                    publicId: $location->publicId,
                    name: $location->name,
                    descriptionExcerpt: $location->descriptionExcerpt,
                ),
                $output->locations,
            ),
        );

        return Inertia::render('Location/Index', $page->toArray());
    }
}
