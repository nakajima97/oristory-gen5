<?php

namespace App\Application\Reference;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Reference\ReferenceNotFoundException;
use App\Domain\Reference\ReferencePublicId;
use App\Domain\Reference\ReferenceRepository;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class DeleteReferenceInteractor implements DeleteReferenceUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private ReferenceRepository $references,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(DeleteReferenceInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $referencePublicId = ReferencePublicId::tryFrom($input->referencePublicId);
        $reference = $referencePublicId === null ? null : $this->references->findInStory($story->id, $referencePublicId);

        if ($reference === null) {
            throw new ReferenceNotFoundException;
        }

        $this->transaction->run(function () use ($story, $reference): void {
            $this->references->delete($reference);
            $this->stories->touch($story->id);
        });
    }
}
