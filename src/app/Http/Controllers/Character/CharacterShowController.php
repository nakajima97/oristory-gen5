<?php

namespace App\Http\Controllers\Character;

use App\Application\Character\ShowCharacterInput;
use App\Application\Character\ShowCharacterUseCase;
use App\Data\Character\CharacterData;
use App\Data\Character\CharacterShowPageData;
use App\Data\Character\CharacterStoryData;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CharacterShowController extends Controller
{
    public function __invoke(Request $request, ShowCharacterUseCase $showCharacter, string $story, string $character): Response
    {
        $output = $showCharacter->execute(new ShowCharacterInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
            characterPublicId: $character,
        ));

        $page = new CharacterShowPageData(
            story: new CharacterStoryData(
                publicId: $output->storyPublicId,
                title: $output->storyTitle,
            ),
            character: new CharacterData(
                publicId: $output->characterPublicId,
                name: $output->name,
                ageAndAppearance: $output->ageAndAppearance,
                personality: $output->personality,
                goal: $output->goal,
                motivation: $output->motivation,
                flaw: $output->flaw,
                secret: $output->secret,
                backstory: $output->backstory,
                speechStyle: $output->speechStyle,
                memo: $output->memo,
            ),
        );

        return Inertia::render('Character/Show', $page->toArray());
    }
}
