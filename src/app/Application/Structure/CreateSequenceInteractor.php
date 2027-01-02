<?php

namespace App\Application\Structure;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;
use App\Domain\Structure\LineNotFoundException;
use App\Domain\Structure\NewSequence;
use App\Domain\Structure\StructureRepository;
use App\Domain\Structure\StructureUnitPublicId;
use App\Domain\Structure\StructureUnitPublicIdGenerator;

class CreateSequenceInteractor implements CreateSequenceUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private StructureRepository $structure,
        private StructureUnitPublicIdGenerator $publicIdGenerator,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(CreateSequenceInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $linePublicId = StructureUnitPublicId::tryFrom($input->linePublicId);
        $lineId = $linePublicId === null ? null : $this->structure->findLineIdInStory($story->id, $linePublicId);

        if ($lineId === null) {
            throw new LineNotFoundException;
        }

        $this->transaction->run(function () use ($story, $lineId, $input): void {
            // 作品の行をロックするので、追加より先に呼ぶ。後にすると、同時に追加したときに並び順の番号が重なる
            $this->stories->touch($story->id);
            $this->structure->appendSequence(new NewSequence(
                publicId: $this->publicIdGenerator->generate(),
                storyId: $story->id,
                lineId: $lineId,
                summary: $input->summary,
                detail: $input->detail,
            ));
        });
    }
}
