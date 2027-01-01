<?php

namespace App\Http\Controllers\Character;

use App\Application\Character\CreateCharacterUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Character\StoreCharacterRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class CharacterStoreController extends Controller
{
    public function __invoke(StoreCharacterRequest $request, CreateCharacterUseCase $createCharacter, string $story): RedirectResponse
    {
        $output = $createCharacter->execute($request->toInput($story));

        Inertia::flash('toast', ['type' => 'success', 'message' => '登場人物を追加しました']);

        return to_route('stories.characters.show', ['story' => $story, 'character' => $output->characterPublicId]);
    }
}
