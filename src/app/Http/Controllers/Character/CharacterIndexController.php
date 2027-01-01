<?php

namespace App\Http\Controllers\Character;

use App\Application\Character\CharacterListItemOutput;
use App\Application\Character\ListCharactersInput;
use App\Application\Character\ListCharactersUseCase;
use App\Data\Character\CharacterIndexPageData;
use App\Data\Character\CharacterListItemData;
use App\Data\Character\CharacterStoryData;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CharacterIndexController extends Controller
{
    public function __invoke(Request $request, ListCharactersUseCase $listCharacters, string $story): Response
    {
        $output = $listCharacters->execute(new ListCharactersInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
        ));

        $page = new CharacterIndexPageData(
            story: new CharacterStoryData(
                publicId: $output->storyPublicId,
                title: $output->storyTitle,
            ),
            characters: array_map(
                fn (CharacterListItemOutput $character): CharacterListItemData => new CharacterListItemData(
                    publicId: $character->publicId,
                    name: $character->name,
                    ageAndAppearanceExcerpt: $character->ageAndAppearanceExcerpt,
                ),
                $output->characters,
            ),
        );

        return Inertia::render('Character/Index', $page->toArray());
    }
}
