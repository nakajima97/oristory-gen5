<?php

namespace App\Http\Controllers\Structure;

use App\Application\Structure\MoveLineUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Structure\MoveLineRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class LineMoveController extends Controller
{
    public function __invoke(MoveLineRequest $request, MoveLineUseCase $moveLine, string $story, string $line): RedirectResponse
    {
        $moveLine->execute($request->toInput($story, $line));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'ラインを動かしました']);

        return to_route('stories.structure.show', ['story' => $story]);
    }
}
