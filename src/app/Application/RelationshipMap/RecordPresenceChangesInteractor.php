<?php

namespace App\Application\RelationshipMap;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Character\CharacterNotFoundException;
use App\Domain\Character\CharacterPublicId;
use App\Domain\Character\CharacterRepository;
use App\Domain\RelationshipMap\NewPresenceChange;
use App\Domain\RelationshipMap\PositionNotFoundException;
use App\Domain\RelationshipMap\PresenceChangePublicIdGenerator;
use App\Domain\RelationshipMap\PresenceChangeRepository;
use App\Domain\RelationshipMap\PresenceChangeType;
use App\Domain\RelationshipMap\PresenceTimeline;
use App\Domain\RelationshipMap\TimelineRepository;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class RecordPresenceChangesInteractor implements RecordPresenceChangesUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private CharacterRepository $characters,
        private TimelineRepository $timelines,
        private PresenceChangeRepository $presenceChanges,
        private PresenceChangePublicIdGenerator $publicIdGenerator,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(RecordPresenceChangesInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $characterPublicIds = array_map(
            fn (string $publicId): CharacterPublicId => CharacterPublicId::tryFrom($publicId) ?? throw new CharacterNotFoundException,
            array_values(array_unique($input->characterPublicIds)),
        );

        if (! $this->characters->existAllInStory($story->id, $characterPublicIds)) {
            throw new CharacterNotFoundException;
        }

        $type = PresenceChangeType::from($input->type);

        $this->transaction->run(function () use ($story, $input, $characterPublicIds, $type): void {
            // 作品の行をロックするので、今の記録を読むより先に呼ぶ。後にすると、同時に記録したときに同じ人物の記録が重なる
            $this->stories->touch($story->id);
            $timeline = $this->timelines->findByStoryId($story->id);
            $unit = $timeline->findUnit($input->position) ?? throw new PositionNotFoundException;
            $presence = new PresenceTimeline($timeline, $this->presenceChanges->findByStoryId($story->id));

            foreach ($characterPublicIds as $characterPublicId) {
                $plan = $presence->planRecording($unit, $characterPublicId, $type);

                if ($plan->changeToDelete !== null) {
                    $this->presenceChanges->delete($plan->changeToDelete->id);
                }

                if ($plan->addsChange) {
                    $this->presenceChanges->add(new NewPresenceChange(
                        publicId: $this->publicIdGenerator->generate(),
                        storyId: $story->id,
                        characterPublicId: $characterPublicId,
                        position: $unit->position,
                        type: $type,
                    ));
                }
            }
        });
    }
}
