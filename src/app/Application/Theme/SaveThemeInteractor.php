<?php

namespace App\Application\Theme;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;
use App\Domain\Theme\Theme;
use App\Domain\Theme\ThemeRepository;

class SaveThemeInteractor implements SaveThemeUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private ThemeRepository $themes,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(SaveThemeInput $input): void
    {
        $publicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $publicId === null ? null : $this->stories->findByPublicId($publicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $this->transaction->run(function () use ($story, $input): void {
            $this->themes->save(new Theme(
                storyId: $story->id,
                summary: $input->summary,
                description: $input->description,
            ));
            $this->stories->touch($story->id);
        });
    }
}
