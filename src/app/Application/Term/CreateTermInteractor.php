<?php

namespace App\Application\Term;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;
use App\Domain\Term\Term;
use App\Domain\Term\TermPublicIdGenerator;
use App\Domain\Term\TermRepository;

class CreateTermInteractor implements CreateTermUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private TermRepository $terms,
        private TermPublicIdGenerator $publicIdGenerator,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(CreateTermInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $this->transaction->run(function () use ($story, $input): void {
            $this->terms->add(new Term(
                publicId: $this->publicIdGenerator->generate(),
                storyId: $story->id,
                name: $input->name,
                reading: $input->reading,
                description: $input->description,
            ));
            $this->stories->touch($story->id);
        });
    }
}
