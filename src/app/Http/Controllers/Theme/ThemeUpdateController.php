<?php

namespace App\Http\Controllers\Theme;

use App\Application\Theme\SaveThemeUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Theme\UpdateThemeRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class ThemeUpdateController extends Controller
{
    public function __invoke(UpdateThemeRequest $request, SaveThemeUseCase $saveTheme, string $story): RedirectResponse
    {
        $saveTheme->execute($request->toInput($story));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'テーマを保存しました']);

        return to_route('stories.theme.show', ['story' => $story]);
    }
}
