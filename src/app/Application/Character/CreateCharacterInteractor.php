<?php

namespace App\Application\Character;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Character\CharacterPublicIdGenerator;
use App\Domain\Character\CharacterRepository;
use App\Domain\Character\NewCharacter;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class CreateCharacterInteractor implements CreateCharacterUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private CharacterRepository $characters,
        private CharacterPublicIdGenerator $publicIdGenerator,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(CreateCharacterInput $input): CreateCharacterOutput
    {
        $publicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $publicId === null ? null : $this->stories->findByPublicId($publicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $character = new NewCharacter(
            publicId: $this->publicIdGenerator->generate(),
            storyId: $story->id,
            profile: $input->profile->toProfile(),
        );

        $this->transaction->run(function () use ($story, $character): void {
            $this->characters->add($character);
            $this->stories->touch($story->id);
        });

        return new CreateCharacterOutput($character->publicId->value);
    }
}
