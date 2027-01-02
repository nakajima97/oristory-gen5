<?php

namespace App\Http\Controllers\RelationshipMap;

use App\Application\RelationshipMap\RecordRelationshipChangeUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\RelationshipMap\StoreRelationshipChangeRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class RelationshipChangeStoreController extends Controller
{
    public function __invoke(StoreRelationshipChangeRequest $request, RecordRelationshipChangeUseCase $recordRelationshipChange, string $story): RedirectResponse
    {
        $input = $request->toInput($story);
        $recordRelationshipChange->execute($input);

        Inertia::flash('toast', ['type' => 'success', 'message' => '変化を記録しました']);

        return to_route('stories.relationship-map.show', ['story' => $story, 'position' => $input->position]);
    }
}
