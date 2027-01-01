<?php

namespace App\Http\Controllers\Term;

use App\Application\Term\CreateTermUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Term\StoreTermRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class TermStoreController extends Controller
{
    public function __invoke(StoreTermRequest $request, CreateTermUseCase $createTerm, string $story): RedirectResponse
    {
        $createTerm->execute($request->toInput($story));

        Inertia::flash('toast', ['type' => 'success', 'message' => '用語を追加しました']);

        return to_route('stories.terms.index', ['story' => $story]);
    }
}
