<?php

namespace App\Http\Controllers\Reference;

use App\Application\Reference\DeleteReferenceInput;
use App\Application\Reference\DeleteReferenceUseCase;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReferenceDestroyController extends Controller
{
    public function __invoke(Request $request, DeleteReferenceUseCase $deleteReference, string $story, string $reference): RedirectResponse
    {
        $deleteReference->execute(new DeleteReferenceInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
            referencePublicId: $reference,
        ));

        Inertia::flash('toast', ['type' => 'success', 'message' => '参考文献を削除しました']);

        return to_route('stories.references.index', ['story' => $story]);
    }
}
