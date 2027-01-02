<?php

namespace App\Application\Story;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class UpdateStoryInteractor implements UpdateStoryUseCase
{
    public function __construct(
        private StoryRepository $repository,
        private StoryPolicy $policy,
    ) {}

    public function execute(UpdateStoryInput $input): void
    {
        $publicId = StoryPublicId::tryFrom($input->publicId);
        $story = $publicId === null ? null : $this->repository->findByPublicId($publicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $this->repository->update($story->rename($input->title));
    }
}
