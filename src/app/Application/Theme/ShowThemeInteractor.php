<?php

namespace App\Application\Theme;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;
use App\Domain\Theme\ThemeRepository;

class ShowThemeInteractor implements ShowThemeUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private ThemeRepository $themes,
    ) {}

    public function execute(ShowThemeInput $input): ShowThemeOutput
    {
        $publicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $publicId === null ? null : $this->stories->findByPublicId($publicId);

        if ($story === null || ! $this->policy->canView($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $theme = $this->themes->findByStoryId($story->id);

        return new ShowThemeOutput(
            storyPublicId: $story->publicId->value,
            storyTitle: $story->title,
            summary: $theme?->summary,
            description: $theme?->description,
        );
    }
}
