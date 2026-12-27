<?php

namespace App\Application\Era;

use App\Domain\Era\EraRepository;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class ShowEraInteractor implements ShowEraUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private EraRepository $eras,
    ) {}

    public function execute(ShowEraInput $input): ShowEraOutput
    {
        $publicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $publicId === null ? null : $this->stories->findByPublicId($publicId);

        if ($story === null || ! $this->policy->canView($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $era = $this->eras->findByStoryId($story->id);

        return new ShowEraOutput(
            storyPublicId: $story->publicId->value,
            storyTitle: $story->title,
            description: $era?->description,
        );
    }
}
