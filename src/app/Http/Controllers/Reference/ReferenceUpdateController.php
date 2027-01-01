<?php

namespace App\Http\Controllers\Reference;

use App\Application\Reference\UpdateReferenceUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Reference\UpdateReferenceRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class ReferenceUpdateController extends Controller
{
    public function __invoke(UpdateReferenceRequest $request, UpdateReferenceUseCase $updateReference, string $story, string $reference): RedirectResponse
    {
        $updateReference->execute($request->toInput($story, $reference));

        Inertia::flash('toast', ['type' => 'success', 'message' => '参考文献を保存しました']);

        return to_route('stories.references.index', ['story' => $story]);
    }
}
