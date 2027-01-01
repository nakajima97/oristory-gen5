<?php

namespace App\Http\Controllers\Character;

use App\Application\Character\UpdateCharacterUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Character\UpdateCharacterRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class CharacterUpdateController extends Controller
{
    public function __invoke(UpdateCharacterRequest $request, UpdateCharacterUseCase $updateCharacter, string $story, string $character): RedirectResponse
    {
        $updateCharacter->execute($request->toInput($story, $character));

        Inertia::flash('toast', ['type' => 'success', 'message' => '登場人物を保存しました']);

        return to_route('stories.characters.show', ['story' => $story, 'character' => $character]);
    }
}
