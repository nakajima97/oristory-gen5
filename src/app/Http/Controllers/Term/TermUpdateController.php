<?php

namespace App\Http\Controllers\Term;

use App\Application\Term\UpdateTermUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Term\UpdateTermRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class TermUpdateController extends Controller
{
    public function __invoke(UpdateTermRequest $request, UpdateTermUseCase $updateTerm, string $story, string $term): RedirectResponse
    {
        $updateTerm->execute($request->toInput($story, $term));

        Inertia::flash('toast', ['type' => 'success', 'message' => '用語を保存しました']);

        return to_route('stories.terms.index', ['story' => $story]);
    }
}
