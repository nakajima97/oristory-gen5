<?php

namespace App\Application\Character;

use App\Domain\Character\CharacterNotFoundException;
use App\Domain\Character\CharacterPublicId;
use App\Domain\Character\CharacterRepository;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class ShowCharacterInteractor implements ShowCharacterUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private CharacterRepository $characters,
    ) {}

    public function execute(ShowCharacterInput $input): ShowCharacterOutput
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canView($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $characterPublicId = CharacterPublicId::tryFrom($input->characterPublicId);
        $character = $characterPublicId === null ? null : $this->characters->findInStory($story->id, $characterPublicId);

        if ($character === null) {
            throw new CharacterNotFoundException;
        }

        return new ShowCharacterOutput(
            storyPublicId: $story->publicId->value,
            storyTitle: $story->title,
            characterPublicId: $character->publicId->value,
            name: $character->profile->name,
            ageAndAppearance: $character->profile->ageAndAppearance,
            personality: $character->profile->personality,
            goal: $character->profile->goal,
            motivation: $character->profile->motivation,
            flaw: $character->profile->flaw,
            secret: $character->profile->secret,
            backstory: $character->profile->backstory,
            speechStyle: $character->profile->speechStyle,
            memo: $character->profile->memo,
        );
    }
}
