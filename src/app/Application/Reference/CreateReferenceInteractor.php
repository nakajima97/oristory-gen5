<?php

namespace App\Application\Reference;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Reference\Reference;
use App\Domain\Reference\ReferencePublicIdGenerator;
use App\Domain\Reference\ReferenceRepository;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class CreateReferenceInteractor implements CreateReferenceUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private ReferenceRepository $references,
        private ReferencePublicIdGenerator $publicIdGenerator,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(CreateReferenceInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $this->transaction->run(function () use ($story, $input): void {
            $this->references->add(new Reference(
                publicId: $this->publicIdGenerator->generate(),
                storyId: $story->id,
                title: $input->title,
                author: $input->author,
                source: $input->source,
                memo: $input->memo,
            ));
            $this->stories->touch($story->id);
        });
    }
}
