<?php

namespace App\Application\Story;

use App\Domain\Story\NewStory;
use App\Domain\Story\StoryRepository;

class CreateStoryInteractor implements CreateStoryUseCase
{
    public function __construct(
        private StoryRepository $repository,
    ) {}

    public function execute(CreateStoryInput $input): void
    {
        $this->repository->add(new NewStory(
            ownerId: $input->userId,
            title: $input->title,
        ));
    }
}
