<?php

namespace App\Http\Controllers\Structure;

use App\Application\Structure\UpdateSceneUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Structure\UpdateSceneRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class SceneUpdateController extends Controller
{
    public function __invoke(UpdateSceneRequest $request, UpdateSceneUseCase $updateScene, string $story, string $scene): RedirectResponse
    {
        $updateScene->execute($request->toInput($story, $scene));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'シーンを保存しました']);

        return to_route('stories.structure.show', ['story' => $story]);
    }
}
