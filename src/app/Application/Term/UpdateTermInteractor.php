<?php

namespace App\Application\Term;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;
use App\Domain\Term\TermNotFoundException;
use App\Domain\Term\TermPublicId;
use App\Domain\Term\TermRepository;

class UpdateTermInteractor implements UpdateTermUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private TermRepository $terms,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(UpdateTermInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $termPublicId = TermPublicId::tryFrom($input->termPublicId);
        $term = $termPublicId === null ? null : $this->terms->findInStory($story->id, $termPublicId);

        if ($term === null) {
            throw new TermNotFoundException;
        }

        $this->transaction->run(function () use ($story, $term, $input): void {
            $this->terms->update($term->edit($input->name, $input->reading, $input->description));
            $this->stories->touch($story->id);
        });
    }
}
