<?php

namespace App\Http\Controllers\Structure;

use App\Application\Structure\DeleteLineInput;
use App\Application\Structure\DeleteLineUseCase;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LineDestroyController extends Controller
{
    public function __invoke(Request $request, DeleteLineUseCase $deleteLine, string $story, string $line): RedirectResponse
    {
        $deleteLine->execute(new DeleteLineInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
            linePublicId: $line,
        ));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'ラインを削除しました']);

        return to_route('stories.structure.show', ['story' => $story]);
    }
}
