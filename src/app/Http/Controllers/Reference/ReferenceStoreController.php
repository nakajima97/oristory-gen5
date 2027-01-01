<?php

namespace App\Http\Controllers\Reference;

use App\Application\Reference\CreateReferenceUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Reference\StoreReferenceRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class ReferenceStoreController extends Controller
{
    public function __invoke(StoreReferenceRequest $request, CreateReferenceUseCase $createReference, string $story): RedirectResponse
    {
        $createReference->execute($request->toInput($story));

        Inertia::flash('toast', ['type' => 'success', 'message' => '参考文献を追加しました']);

        return to_route('stories.references.index', ['story' => $story]);
    }
}
