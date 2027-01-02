<?php

namespace App\Application\Structure;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;
use App\Domain\Structure\SceneNotFoundException;
use App\Domain\Structure\StructureRepository;
use App\Domain\Structure\StructureUnitPublicId;

class UpdateSceneInteractor implements UpdateSceneUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private StructureRepository $structure,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(UpdateSceneInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $scenePublicId = StructureUnitPublicId::tryFrom($input->scenePublicId);
        $sceneId = $scenePublicId === null ? null : $this->structure->findSceneIdInStory($story->id, $scenePublicId);

        if ($sceneId === null) {
            throw new SceneNotFoundException;
        }

        $this->transaction->run(function () use ($story, $sceneId, $input): void {
            // 構成を変える操作は、どれも作品の行を先にロックする。順番が違うと、同時に実行したときにデッドロックになりうる
            $this->stories->touch($story->id);
            $this->structure->updateScene($sceneId, $input->summary, $input->detail);
        });
    }
}
