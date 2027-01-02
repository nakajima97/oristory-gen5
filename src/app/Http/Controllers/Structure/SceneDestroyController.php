<?php

namespace App\Http\Controllers\Structure;

use App\Application\Structure\DeleteSceneInput;
use App\Application\Structure\DeleteSceneUseCase;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SceneDestroyController extends Controller
{
    public function __invoke(Request $request, DeleteSceneUseCase $deleteScene, string $story, string $scene): RedirectResponse
    {
        $deleteScene->execute(new DeleteSceneInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
            scenePublicId: $scene,
        ));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'シーンを削除しました']);

        return to_route('stories.structure.show', ['story' => $story]);
    }
}
