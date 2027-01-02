<?php

namespace App\Http\Controllers\Structure;

use App\Application\Structure\DeleteSequenceInput;
use App\Application\Structure\DeleteSequenceUseCase;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SequenceDestroyController extends Controller
{
    public function __invoke(Request $request, DeleteSequenceUseCase $deleteSequence, string $story, string $sequence): RedirectResponse
    {
        $deleteSequence->execute(new DeleteSequenceInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
            sequencePublicId: $sequence,
        ));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'シークエンスを削除しました']);

        return to_route('stories.structure.show', ['story' => $story]);
    }
}
