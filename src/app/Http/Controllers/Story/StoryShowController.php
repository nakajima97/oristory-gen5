<?php

namespace App\Http\Controllers\Story;

use App\Application\Story\ShowStoryInput;
use App\Application\Story\ShowStoryUseCase;
use App\Data\Story\StoryDetailData;
use App\Data\Story\StoryShowPageData;
use App\Http\Controllers\Controller;
use DateTimeZone;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StoryShowController extends Controller
{
    private const DISPLAY_TIMEZONE = 'Asia/Tokyo';

    public function __invoke(Request $request, ShowStoryUseCase $showStory, string $story): Response
    {
        // ルートの制約で弾くと auth より先に 404 になり、未ログインでもログイン画面へ移動しなくなる
        $storyId = filter_var($story, FILTER_VALIDATE_INT);
        abort_if($storyId === false, 404);

        $output = $showStory->execute(new ShowStoryInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyId: $storyId,
        ));

        $page = new StoryShowPageData(
            story: new StoryDetailData(
                title: $output->title,
                updatedAt: $output->updatedAt
                    ->setTimezone(new DateTimeZone(self::DISPLAY_TIMEZONE))
                    ->format('Y/m/d H:i'),
            ),
        );

        return Inertia::render('Story/Show', $page->toArray());
    }
}
