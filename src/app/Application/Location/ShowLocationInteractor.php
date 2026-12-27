<?php

namespace App\Application\Location;

use App\Domain\Location\LocationNotFoundException;
use App\Domain\Location\LocationPublicId;
use App\Domain\Location\LocationRepository;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class ShowLocationInteractor implements ShowLocationUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private LocationRepository $locations,
    ) {}

    public function execute(ShowLocationInput $input): ShowLocationOutput
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canView($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $locationPublicId = LocationPublicId::tryFrom($input->locationPublicId);
        $location = $locationPublicId === null ? null : $this->locations->findInStory($story->id, $locationPublicId);

        if ($location === null) {
            throw new LocationNotFoundException;
        }

        return new ShowLocationOutput(
            storyPublicId: $story->publicId->value,
            storyTitle: $story->title,
            locationPublicId: $location->publicId->value,
            name: $location->name,
            description: $location->description,
        );
    }
}
