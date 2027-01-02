<?php

namespace App\Http\Controllers\Story;

use App\Application\Story\UpdateStoryUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Story\UpdateStoryRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class StoryUpdateController extends Controller
{
    public function __invoke(UpdateStoryRequest $request, UpdateStoryUseCase $updateStory, string $story): RedirectResponse
    {
        $updateStory->execute($request->toInput($story));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'タイトルを保存しました']);

        return to_route('stories.show', ['story' => $story]);
    }
}
