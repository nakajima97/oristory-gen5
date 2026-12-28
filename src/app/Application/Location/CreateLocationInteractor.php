<?php

namespace App\Application\Location;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Location\LocationPublicIdGenerator;
use App\Domain\Location\LocationRepository;
use App\Domain\Location\NewLocation;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class CreateLocationInteractor implements CreateLocationUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private LocationRepository $locations,
        private LocationPublicIdGenerator $publicIdGenerator,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(CreateLocationInput $input): void
    {
        $publicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $publicId === null ? null : $this->stories->findByPublicId($publicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $this->transaction->run(function () use ($story, $input): void {
            $this->locations->add(new NewLocation(
                publicId: $this->publicIdGenerator->generate(),
                storyId: $story->id,
                name: $input->name,
                description: $input->description,
            ));
            $this->stories->touch($story->id);
        });
    }
}
