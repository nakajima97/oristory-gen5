<?php

namespace App\Http\Controllers\Structure;

use App\Application\Structure\UpdateLineUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Structure\UpdateLineRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class LineUpdateController extends Controller
{
    public function __invoke(UpdateLineRequest $request, UpdateLineUseCase $updateLine, string $story, string $line): RedirectResponse
    {
        $updateLine->execute($request->toInput($story, $line));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'ラインを保存しました']);

        return to_route('stories.structure.show', ['story' => $story]);
    }
}
