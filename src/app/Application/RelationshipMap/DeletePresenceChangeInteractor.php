<?php

namespace App\Application\RelationshipMap;

use App\Application\Shared\TransactionExecutor;
use App\Domain\RelationshipMap\PresenceChangeNotFoundException;
use App\Domain\RelationshipMap\PresenceChangePublicId;
use App\Domain\RelationshipMap\PresenceChangeRepository;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class DeletePresenceChangeInteractor implements DeletePresenceChangeUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private PresenceChangeRepository $presenceChanges,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(DeletePresenceChangeInput $input): DeletePresenceChangeOutput
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $publicId = PresenceChangePublicId::tryFrom($input->presenceChangePublicId);
        $change = $publicId === null ? null : $this->presenceChanges->findInStory($story->id, $publicId);

        if ($change === null) {
            throw new PresenceChangeNotFoundException;
        }

        $this->transaction->run(function () use ($story, $change): void {
            // 構成や記録を変える操作は、どれも作品の行を先にロックする。順番が違うと、同時に実行したときにデッドロックになりうる
            $this->stories->touch($story->id);
            $this->presenceChanges->delete($change->id);
        });

        return new DeletePresenceChangeOutput($change->position->value);
    }
}
