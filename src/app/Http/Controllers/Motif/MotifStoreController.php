<?php

namespace App\Http\Controllers\Motif;

use App\Application\Motif\CreateMotifUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Motif\StoreMotifRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class MotifStoreController extends Controller
{
    public function __invoke(StoreMotifRequest $request, CreateMotifUseCase $createMotif, string $story): RedirectResponse
    {
        $createMotif->execute($request->toInput($story));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'モチーフを追加しました']);

        return to_route('stories.motifs.index', ['story' => $story]);
    }
}
