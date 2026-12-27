<?php

namespace App\Http\Controllers\Theme;

use App\Application\Theme\ShowThemeInput;
use App\Application\Theme\ShowThemeUseCase;
use App\Data\Theme\ThemeData;
use App\Data\Theme\ThemeShowPageData;
use App\Data\Theme\ThemeStoryData;
use App\Http\Controllers\Concerns\ParsesStoryId;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ThemeShowController extends Controller
{
    use ParsesStoryId;

    public function __invoke(Request $request, ShowThemeUseCase $showTheme, string $story): Response
    {
        $output = $showTheme->execute(new ShowThemeInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyId: $this->parseStoryId($story),
        ));

        $page = new ThemeShowPageData(
            story: new ThemeStoryData(
                id: $output->storyId,
                title: $output->storyTitle,
            ),
            theme: new ThemeData(
                summary: $output->summary,
                description: $output->description,
            ),
        );

        return Inertia::render('Theme/Show', $page->toArray());
    }
}
