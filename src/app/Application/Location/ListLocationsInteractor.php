<?php

namespace App\Application\Location;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class ListLocationsInteractor implements ListLocationsUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private LocationListQueryService $queryService,
    ) {}

    public function execute(ListLocationsInput $input): ListLocationsOutput
    {
        $publicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $publicId === null ? null : $this->stories->findByPublicId($publicId);

        if ($story === null || ! $this->policy->canView($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        return new ListLocationsOutput(
            storyPublicId: $story->publicId->value,
            storyTitle: $story->title,
            locations: $this->queryService->findByStoryId($story->id),
        );
    }
}
