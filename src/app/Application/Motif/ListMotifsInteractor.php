<?php

namespace App\Application\Motif;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class ListMotifsInteractor implements ListMotifsUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private MotifListQueryService $queryService,
    ) {}

    public function execute(ListMotifsInput $input): ListMotifsOutput
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canView($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        return new ListMotifsOutput(
            storyPublicId: $story->publicId->value,
            storyTitle: $story->title,
            motifs: $this->queryService->findByStoryId($story->id),
        );
    }
}
