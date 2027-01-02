<?php

namespace App\Http\Controllers\Structure;

use App\Application\Structure\CreateSceneUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Structure\StoreSceneRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class SceneStoreController extends Controller
{
    public function __invoke(StoreSceneRequest $request, CreateSceneUseCase $createScene, string $story, string $sequence): RedirectResponse
    {
        $createScene->execute($request->toInput($story, $sequence));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'シーンを追加しました']);

        return to_route('stories.structure.show', ['story' => $story]);
    }
}
