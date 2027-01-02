<?php

namespace App\Http\Controllers\RelationshipMap;

use App\Application\RelationshipMap\DeleteRelationshipChangeInput;
use App\Application\RelationshipMap\DeleteRelationshipChangeUseCase;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RelationshipChangeDestroyController extends Controller
{
    public function __invoke(Request $request, DeleteRelationshipChangeUseCase $deleteRelationshipChange, string $story, string $relationshipChange): RedirectResponse
    {
        $output = $deleteRelationshipChange->execute(new DeleteRelationshipChangeInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
            relationshipChangePublicId: $relationshipChange,
        ));

        Inertia::flash('toast', ['type' => 'success', 'message' => '記録を消しました']);

        return to_route('stories.relationship-map.show', ['story' => $story, 'position' => $output->position]);
    }
}
