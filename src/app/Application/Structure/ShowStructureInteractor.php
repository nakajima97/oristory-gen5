<?php

namespace App\Application\Structure;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class ShowStructureInteractor implements ShowStructureUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private StructureQueryService $queryService,
    ) {}

    public function execute(ShowStructureInput $input): ShowStructureOutput
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canView($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        return new ShowStructureOutput(
            storyPublicId: $story->publicId->value,
            storyTitle: $story->title,
            lines: $this->queryService->findLinesByStoryId($story->id),
        );
    }
}
