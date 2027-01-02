<?php

namespace App\Http\Controllers\Structure;

use App\Application\Structure\UpdateSequenceUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Structure\UpdateSequenceRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class SequenceUpdateController extends Controller
{
    public function __invoke(UpdateSequenceRequest $request, UpdateSequenceUseCase $updateSequence, string $story, string $sequence): RedirectResponse
    {
        $updateSequence->execute($request->toInput($story, $sequence));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'シークエンスを保存しました']);

        return to_route('stories.structure.show', ['story' => $story]);
    }
}
