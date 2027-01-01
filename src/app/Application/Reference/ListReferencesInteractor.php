<?php

namespace App\Application\Reference;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class ListReferencesInteractor implements ListReferencesUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private ReferenceListQueryService $queryService,
    ) {}

    public function execute(ListReferencesInput $input): ListReferencesOutput
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canView($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        return new ListReferencesOutput(
            storyPublicId: $story->publicId->value,
            storyTitle: $story->title,
            references: $this->queryService->findByStoryId($story->id),
        );
    }
}
