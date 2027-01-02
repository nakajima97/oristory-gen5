<?php

namespace App\Http\Controllers\Structure;

use App\Application\Structure\MoveSequenceUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Structure\MoveSequenceRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class SequenceMoveController extends Controller
{
    public function __invoke(MoveSequenceRequest $request, MoveSequenceUseCase $moveSequence, string $story, string $sequence): RedirectResponse
    {
        $moveSequence->execute($request->toInput($story, $sequence));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'シークエンスを動かしました']);

        return to_route('stories.structure.show', ['story' => $story]);
    }
}
