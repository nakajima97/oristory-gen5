<?php

namespace App\Application\RelationshipMap;

use App\Application\Shared\TransactionExecutor;
use App\Domain\RelationshipMap\RelationshipChangeNotFoundException;
use App\Domain\RelationshipMap\RelationshipChangePublicId;
use App\Domain\RelationshipMap\RelationshipChangeRepository;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class DeleteRelationshipChangeInteractor implements DeleteRelationshipChangeUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private RelationshipChangeRepository $relationshipChanges,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(DeleteRelationshipChangeInput $input): DeleteRelationshipChangeOutput
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $publicId = RelationshipChangePublicId::tryFrom($input->relationshipChangePublicId);
        $change = $publicId === null ? null : $this->relationshipChanges->findInStory($story->id, $publicId);

        if ($change === null) {
            throw new RelationshipChangeNotFoundException;
        }

        $this->transaction->run(function () use ($story, $change): void {
            // 構成や記録を変える操作は、どれも作品の行を先にロックする。順番が違うと、同時に実行したときにデッドロックになりうる
            $this->stories->touch($story->id);
            $this->relationshipChanges->delete($change->id);
        });

        return new DeleteRelationshipChangeOutput($change->position->value);
    }
}
