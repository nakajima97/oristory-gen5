<?php

namespace App\Http\Controllers\Story;

use App\Application\Story\ListStoriesInput;
use App\Application\Story\ListStoriesUseCase;
use App\Application\Story\StoryListItemOutput;
use App\Data\Story\StoryIndexPageData;
use App\Data\Story\StoryListItemData;
use App\Http\Controllers\Controller;
use DateTimeZone;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StoryIndexController extends Controller
{
    private const DISPLAY_TIMEZONE = 'Asia/Tokyo';

    public function __invoke(Request $request, ListStoriesUseCase $listStories): Response
    {
        $outputs = $listStories->execute(new ListStoriesInput(userId: (int) $request->user()?->getAuthIdentifier()));

        $timezone = new DateTimeZone(self::DISPLAY_TIMEZONE);

        $page = new StoryIndexPageData(
            stories: array_map(
                fn (StoryListItemOutput $output): StoryListItemData => new StoryListItemData(
                    publicId: $output->publicId,
                    title: $output->title,
                    updatedAt: $output->updatedAt->setTimezone($timezone)->format('Y/m/d H:i'),
                ),
                $outputs,
            ),
        );

        return Inertia::render('Story/Index', $page->toArray());
    }
}
