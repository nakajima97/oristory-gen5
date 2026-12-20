<?php

namespace App\Http\Controllers\Story;

use App\Application\Story\CreateStoryUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Story\StoreStoryRequest;
use Illuminate\Http\RedirectResponse;

class StoryStoreController extends Controller
{
    public function __invoke(StoreStoryRequest $request, CreateStoryUseCase $createStory): RedirectResponse
    {
        $createStory->execute($request->toInput());

        return to_route('stories.index');
    }
}
