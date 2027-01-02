<?php

namespace App\Application\Structure;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;
use App\Domain\Structure\LineNotFoundException;
use App\Domain\Structure\SequenceNotFoundException;
use App\Domain\Structure\StructureRepository;
use App\Domain\Structure\StructureUnitPublicId;

class MoveSequenceInteractor implements MoveSequenceUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private StructureRepository $structure,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(MoveSequenceInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $this->transaction->run(function () use ($story, $input): void {
            // 作品の行をロックするので、構成を読むより先に呼ぶ。後にすると、同時に構成を変えたときに古い並びで上書きする
            $this->stories->touch($story->id);

            $sequenceId = $this->findSequenceId($story->id, $input->sequencePublicId);
            $lineId = $this->findLineId($story->id, $input->destinationLinePublicId);
            $afterId = $input->afterPublicId === null ? null : $this->findSequenceId($story->id, $input->afterPublicId);
            $order = $this->structure->findSequenceOrderInLine($lineId)->place($sequenceId, $afterId)
                ?? throw new SequenceNotFoundException;

            $this->structure->saveSequenceOrderInLine($lineId, $order);
        });
    }

    private function findSequenceId(int $storyId, string $value): int
    {
        $publicId = StructureUnitPublicId::tryFrom($value);
        $id = $publicId === null ? null : $this->structure->findSequenceIdInStory($storyId, $publicId);

        return $id ?? throw new SequenceNotFoundException;
    }

    private function findLineId(int $storyId, string $value): int
    {
        $publicId = StructureUnitPublicId::tryFrom($value);
        $id = $publicId === null ? null : $this->structure->findLineIdInStory($storyId, $publicId);

        return $id ?? throw new LineNotFoundException;
    }
}
