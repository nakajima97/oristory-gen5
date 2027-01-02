<?php

namespace App\Http\Controllers\Structure;

use App\Application\Structure\MoveSceneUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Structure\MoveSceneRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class SceneMoveController extends Controller
{
    public function __invoke(MoveSceneRequest $request, MoveSceneUseCase $moveScene, string $story, string $scene): RedirectResponse
    {
        $moveScene->execute($request->toInput($story, $scene));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'シーンを動かしました']);

        return to_route('stories.structure.show', ['story' => $story]);
    }
}
