<?php

namespace App\Application\Story;

class ListStoriesInteractor implements ListStoriesUseCase
{
    public function __construct(
        private StoryListQueryService $queryService,
    ) {}

    public function execute(ListStoriesInput $input): array
    {
        return $this->queryService->findByOwner($input->userId);
    }
}
