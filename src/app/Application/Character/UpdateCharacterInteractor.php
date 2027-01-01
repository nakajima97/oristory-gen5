<?php

namespace App\Application\Character;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Character\CharacterNotFoundException;
use App\Domain\Character\CharacterPublicId;
use App\Domain\Character\CharacterRepository;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class UpdateCharacterInteractor implements UpdateCharacterUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private CharacterRepository $characters,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(UpdateCharacterInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $characterPublicId = CharacterPublicId::tryFrom($input->characterPublicId);
        $character = $characterPublicId === null ? null : $this->characters->findInStory($story->id, $characterPublicId);

        if ($character === null) {
            throw new CharacterNotFoundException;
        }

        $this->transaction->run(function () use ($story, $character, $input): void {
            $this->characters->update($character->edit($input->profile->toProfile()));
            $this->stories->touch($story->id);
        });
    }
}
