<?php

namespace App\Application\Structure;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;
use App\Domain\Structure\NewScene;
use App\Domain\Structure\SequenceNotFoundException;
use App\Domain\Structure\StructureRepository;
use App\Domain\Structure\StructureUnitPublicId;
use App\Domain\Structure\StructureUnitPublicIdGenerator;

class CreateSceneInteractor implements CreateSceneUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private StructureRepository $structure,
        private StructureUnitPublicIdGenerator $publicIdGenerator,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(CreateSceneInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $sequencePublicId = StructureUnitPublicId::tryFrom($input->sequencePublicId);
        $sequenceId = $sequencePublicId === null ? null : $this->structure->findSequenceIdInStory($story->id, $sequencePublicId);

        if ($sequenceId === null) {
            throw new SequenceNotFoundException;
        }

        $this->transaction->run(function () use ($story, $sequenceId, $input): void {
            // 作品の行をロックするので、追加より先に呼ぶ。後にすると、同時に追加したときに並び順の番号が重なる
            $this->stories->touch($story->id);
            $this->structure->appendScene(new NewScene(
                publicId: $this->publicIdGenerator->generate(),
                storyId: $story->id,
                sequenceId: $sequenceId,
                summary: $input->summary,
                detail: $input->detail,
            ));
        });
    }
}
