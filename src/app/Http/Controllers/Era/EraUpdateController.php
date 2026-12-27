<?php

namespace App\Http\Controllers\Era;

use App\Application\Era\SaveEraUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Era\UpdateEraRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class EraUpdateController extends Controller
{
    public function __invoke(UpdateEraRequest $request, SaveEraUseCase $saveEra, string $story): RedirectResponse
    {
        $saveEra->execute($request->toInput($story));

        Inertia::flash('toast', ['type' => 'success', 'message' => '時代背景を保存しました']);

        return to_route('stories.era.show', ['story' => $story]);
    }
}
