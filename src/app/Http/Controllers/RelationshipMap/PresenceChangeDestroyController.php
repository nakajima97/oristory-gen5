<?php

namespace App\Http\Controllers\RelationshipMap;

use App\Application\RelationshipMap\DeletePresenceChangeInput;
use App\Application\RelationshipMap\DeletePresenceChangeUseCase;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PresenceChangeDestroyController extends Controller
{
    public function __invoke(Request $request, DeletePresenceChangeUseCase $deletePresenceChange, string $story, string $presenceChange): RedirectResponse
    {
        $output = $deletePresenceChange->execute(new DeletePresenceChangeInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
            presenceChangePublicId: $presenceChange,
        ));

        Inertia::flash('toast', ['type' => 'success', 'message' => '記録を消しました']);

        return to_route('stories.relationship-map.show', ['story' => $story, 'position' => $output->position]);
    }
}
