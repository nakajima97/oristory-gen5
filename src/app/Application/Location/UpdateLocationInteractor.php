<?php

namespace App\Application\Location;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Location\LocationNotFoundException;
use App\Domain\Location\LocationPublicId;
use App\Domain\Location\LocationRepository;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class UpdateLocationInteractor implements UpdateLocationUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private LocationRepository $locations,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(UpdateLocationInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $locationPublicId = LocationPublicId::tryFrom($input->locationPublicId);
        $location = $locationPublicId === null ? null : $this->locations->findInStory($story->id, $locationPublicId);

        if ($location === null) {
            throw new LocationNotFoundException;
        }

        $this->transaction->run(function () use ($story, $location, $input): void {
            $this->locations->update($location->edit($input->name, $input->description));
            $this->stories->touch($story->id);
        });
    }
}
