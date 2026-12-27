<?php

namespace App\Http\Controllers\Story;

use App\Application\Story\ShowStoryInput;
use App\Application\Story\ShowStoryUseCase;
use App\Data\Story\StoryDetailData;
use App\Data\Story\StoryShowPageData;
use App\Http\Controllers\Concerns\ParsesStoryId;
use App\Http\Controllers\Controller;
use DateTimeZone;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StoryShowController extends Controller
{
    use ParsesStoryId;

    private const DISPLAY_TIMEZONE = 'Asia/Tokyo';

    public function __invoke(Request $request, ShowStoryUseCase $showStory, string $story): Response
    {
        $output = $showStory->execute(new ShowStoryInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyId: $this->parseStoryId($story),
        ));

        $page = new StoryShowPageData(
            story: new StoryDetailData(
                id: $output->id,
                title: $output->title,
                updatedAt: $output->updatedAt
                    ->setTimezone(new DateTimeZone(self::DISPLAY_TIMEZONE))
                    ->format('Y/m/d H:i'),
            ),
        );

        return Inertia::render('Story/Show', $page->toArray());
    }
}
