<?php

namespace App\Application\Structure;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;
use App\Domain\Structure\LineNotFoundException;
use App\Domain\Structure\StructureRepository;
use App\Domain\Structure\StructureUnitPublicId;

class MoveLineInteractor implements MoveLineUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private StructureRepository $structure,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(MoveLineInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $this->transaction->run(function () use ($story, $input): void {
            // 作品の行をロックするので、構成を読むより先に呼ぶ。後にすると、同時に構成を変えたときに古い並びで上書きする
            $this->stories->touch($story->id);

            $lineId = $this->findLineId($story->id, $input->linePublicId);
            $afterId = $input->afterPublicId === null ? null : $this->findLineId($story->id, $input->afterPublicId);
            $order = $this->structure->findLineOrderInStory($story->id)->place($lineId, $afterId)
                ?? throw new LineNotFoundException;

            $this->structure->saveLineOrder($order);
        });
    }

    private function findLineId(int $storyId, string $value): int
    {
        $publicId = StructureUnitPublicId::tryFrom($value);
        $id = $publicId === null ? null : $this->structure->findLineIdInStory($storyId, $publicId);

        return $id ?? throw new LineNotFoundException;
    }
}
