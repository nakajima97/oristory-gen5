<?php

namespace App\Application\Term;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class ListTermsInteractor implements ListTermsUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private TermListQueryService $queryService,
    ) {}

    public function execute(ListTermsInput $input): ListTermsOutput
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canView($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        return new ListTermsOutput(
            storyPublicId: $story->publicId->value,
            storyTitle: $story->title,
            terms: $this->queryService->findByStoryId($story->id),
        );
    }
}
