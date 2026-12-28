<?php

namespace App\Application\Motif;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Motif\MotifNotFoundException;
use App\Domain\Motif\MotifPublicId;
use App\Domain\Motif\MotifRepository;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class DeleteMotifInteractor implements DeleteMotifUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private MotifRepository $motifs,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(DeleteMotifInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $motifPublicId = MotifPublicId::tryFrom($input->motifPublicId);
        $motif = $motifPublicId === null ? null : $this->motifs->findInStory($story->id, $motifPublicId);

        if ($motif === null) {
            throw new MotifNotFoundException;
        }

        $this->transaction->run(function () use ($story, $motif): void {
            $this->motifs->delete($motif);
            $this->stories->touch($story->id);
        });
    }
}
