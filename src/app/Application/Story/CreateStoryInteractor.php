<?php

namespace App\Application\Story;

use App\Domain\Story\NewStory;
use App\Domain\Story\StoryPublicIdGenerator;
use App\Domain\Story\StoryRepository;

class CreateStoryInteractor implements CreateStoryUseCase
{
    public function __construct(
        private StoryRepository $repository,
        private StoryPublicIdGenerator $publicIdGenerator,
    ) {}

    public function execute(CreateStoryInput $input): void
    {
        $this->repository->add(new NewStory(
            publicId: $this->publicIdGenerator->generate(),
            ownerId: $input->userId,
            title: $input->title,
        ));
    }
}
