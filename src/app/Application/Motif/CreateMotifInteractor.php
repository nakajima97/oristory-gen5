<?php

namespace App\Application\Motif;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Motif\Motif;
use App\Domain\Motif\MotifPublicIdGenerator;
use App\Domain\Motif\MotifRepository;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class CreateMotifInteractor implements CreateMotifUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private MotifRepository $motifs,
        private MotifPublicIdGenerator $publicIdGenerator,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(CreateMotifInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $this->transaction->run(function () use ($story, $input): void {
            $this->motifs->add(new Motif(
                publicId: $this->publicIdGenerator->generate(),
                storyId: $story->id,
                name: $input->name,
                description: $input->description,
            ));
            $this->stories->touch($story->id);
        });
    }
}
