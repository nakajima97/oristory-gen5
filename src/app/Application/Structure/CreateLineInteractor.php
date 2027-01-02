<?php

namespace App\Application\Structure;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;
use App\Domain\Structure\NewLine;
use App\Domain\Structure\StructureRepository;
use App\Domain\Structure\StructureUnitPublicIdGenerator;

class CreateLineInteractor implements CreateLineUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private StructureRepository $structure,
        private StructureUnitPublicIdGenerator $publicIdGenerator,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(CreateLineInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $this->transaction->run(function () use ($story, $input): void {
            // 作品の行をロックするので、追加より先に呼ぶ。後にすると、同時に追加したときに並び順の番号が重なる
            $this->stories->touch($story->id);
            $this->structure->appendLine(new NewLine(
                publicId: $this->publicIdGenerator->generate(),
                storyId: $story->id,
                summary: $input->summary,
                detail: $input->detail,
            ));
        });
    }
}
