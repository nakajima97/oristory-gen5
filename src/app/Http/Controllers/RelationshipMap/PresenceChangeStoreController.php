<?php

namespace App\Http\Controllers\RelationshipMap;

use App\Application\RelationshipMap\RecordPresenceChangesUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\RelationshipMap\StorePresenceChangesRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class PresenceChangeStoreController extends Controller
{
    public function __invoke(StorePresenceChangesRequest $request, RecordPresenceChangesUseCase $recordPresenceChanges, string $story): RedirectResponse
    {
        $input = $request->toInput($story);
        $recordPresenceChanges->execute($input);

        Inertia::flash('toast', ['type' => 'success', 'message' => '変化を記録しました']);

        return to_route('stories.relationship-map.show', ['story' => $story, 'position' => $input->position]);
    }
}
