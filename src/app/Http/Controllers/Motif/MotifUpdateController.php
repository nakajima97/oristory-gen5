<?php

namespace App\Http\Controllers\Motif;

use App\Application\Motif\UpdateMotifUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Motif\UpdateMotifRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class MotifUpdateController extends Controller
{
    public function __invoke(UpdateMotifRequest $request, UpdateMotifUseCase $updateMotif, string $story, string $motif): RedirectResponse
    {
        $updateMotif->execute($request->toInput($story, $motif));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'モチーフを保存しました']);

        return to_route('stories.motifs.index', ['story' => $story]);
    }
}
