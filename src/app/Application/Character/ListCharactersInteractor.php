<?php

namespace App\Application\Character;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class ListCharactersInteractor implements ListCharactersUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private CharacterListQueryService $queryService,
    ) {}

    public function execute(ListCharactersInput $input): ListCharactersOutput
    {
        $publicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $publicId === null ? null : $this->stories->findByPublicId($publicId);

        if ($story === null || ! $this->policy->canView($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        return new ListCharactersOutput(
            storyPublicId: $story->publicId->value,
            storyTitle: $story->title,
            characters: $this->queryService->findByStoryId($story->id),
        );
    }
}
