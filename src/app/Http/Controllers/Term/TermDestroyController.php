<?php

namespace App\Http\Controllers\Term;

use App\Application\Term\DeleteTermInput;
use App\Application\Term\DeleteTermUseCase;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TermDestroyController extends Controller
{
    public function __invoke(Request $request, DeleteTermUseCase $deleteTerm, string $story, string $term): RedirectResponse
    {
        $deleteTerm->execute(new DeleteTermInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
            termPublicId: $term,
        ));

        Inertia::flash('toast', ['type' => 'success', 'message' => '用語を削除しました']);

        return to_route('stories.terms.index', ['story' => $story]);
    }
}
