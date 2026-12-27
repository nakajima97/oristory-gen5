<?php

namespace App\Application\Story;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class ShowStoryInteractor implements ShowStoryUseCase
{
    public function __construct(
        private StoryRepository $repository,
        private StoryPolicy $policy,
    ) {}

    public function execute(ShowStoryInput $input): ShowStoryOutput
    {
        $publicId = StoryPublicId::tryFrom($input->publicId);
        $story = $publicId === null ? null : $this->repository->findByPublicId($publicId);

        if ($story === null || ! $this->policy->canView($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        return new ShowStoryOutput(
            publicId: $story->publicId->value,
            title: $story->title,
            updatedAt: $story->updatedAt,
        );
    }
}
