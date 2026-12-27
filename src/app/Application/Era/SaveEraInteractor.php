<?php

namespace App\Application\Era;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Era\Era;
use App\Domain\Era\EraRepository;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class SaveEraInteractor implements SaveEraUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private EraRepository $eras,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(SaveEraInput $input): void
    {
        $publicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $publicId === null ? null : $this->stories->findByPublicId($publicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $this->transaction->run(function () use ($story, $input): void {
            $this->eras->save(new Era(
                storyId: $story->id,
                description: $input->description,
            ));
            $this->stories->touch($story->id);
        });
    }
}
