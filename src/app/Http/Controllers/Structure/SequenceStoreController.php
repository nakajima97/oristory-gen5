<?php

namespace App\Http\Controllers\Structure;

use App\Application\Structure\CreateSequenceUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Structure\StoreSequenceRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class SequenceStoreController extends Controller
{
    public function __invoke(StoreSequenceRequest $request, CreateSequenceUseCase $createSequence, string $story, string $line): RedirectResponse
    {
        $createSequence->execute($request->toInput($story, $line));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'シークエンスを追加しました']);

        return to_route('stories.structure.show', ['story' => $story]);
    }
}
