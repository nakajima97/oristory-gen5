<?php

namespace App\Http\Controllers\Structure;

use App\Application\Structure\CreateLineUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Structure\StoreLineRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class LineStoreController extends Controller
{
    public function __invoke(StoreLineRequest $request, CreateLineUseCase $createLine, string $story): RedirectResponse
    {
        $createLine->execute($request->toInput($story));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'ラインを追加しました']);

        return to_route('stories.structure.show', ['story' => $story]);
    }
}
