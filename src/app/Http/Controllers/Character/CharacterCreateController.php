<?php

namespace App\Http\Controllers\Character;

use App\Application\Story\ShowStoryInput;
use App\Application\Story\ShowStoryUseCase;
use App\Data\Character\CharacterCreatePageData;
use App\Data\Character\CharacterStoryData;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CharacterCreateController extends Controller
{
    public function __invoke(Request $request, ShowStoryUseCase $showStory, string $story): Response
    {
        $output = $showStory->execute(new ShowStoryInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            publicId: $story,
        ));

        $page = new CharacterCreatePageData(
            story: new CharacterStoryData(
                publicId: $output->publicId,
                title: $output->title,
            ),
        );

        return Inertia::render('Character/Create', $page->toArray());
    }
}
