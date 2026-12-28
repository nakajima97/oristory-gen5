<?php

namespace App\Http\Controllers\Motif;

use App\Application\Motif\DeleteMotifInput;
use App\Application\Motif\DeleteMotifUseCase;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MotifDestroyController extends Controller
{
    public function __invoke(Request $request, DeleteMotifUseCase $deleteMotif, string $story, string $motif): RedirectResponse
    {
        $deleteMotif->execute(new DeleteMotifInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
            motifPublicId: $motif,
        ));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'モチーフを削除しました']);

        return to_route('stories.motifs.index', ['story' => $story]);
    }
}
