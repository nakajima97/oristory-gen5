<?php

namespace App\Application\RelationshipMap;

use App\Application\Shared\TransactionExecutor;
use App\Domain\Character\CharacterNotFoundException;
use App\Domain\Character\CharacterPublicId;
use App\Domain\Character\CharacterRepository;
use App\Domain\RelationshipMap\NewRelationshipChange;
use App\Domain\RelationshipMap\PositionNotFoundException;
use App\Domain\RelationshipMap\RelationshipChangePublicIdGenerator;
use App\Domain\RelationshipMap\RelationshipChangeRepository;
use App\Domain\RelationshipMap\RelationshipDirection;
use App\Domain\RelationshipMap\RelationshipTimeline;
use App\Domain\RelationshipMap\TimelineRepository;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;

class RecordRelationshipChangeInteractor implements RecordRelationshipChangeUseCase
{
    public function __construct(
        private StoryRepository $stories,
        private StoryPolicy $policy,
        private CharacterRepository $characters,
        private TimelineRepository $timelines,
        private RelationshipChangeRepository $relationshipChanges,
        private RelationshipChangePublicIdGenerator $publicIdGenerator,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(RecordRelationshipChangeInput $input): void
    {
        $storyPublicId = StoryPublicId::tryFrom($input->storyPublicId);
        $story = $storyPublicId === null ? null : $this->stories->findByPublicId($storyPublicId);

        if ($story === null || ! $this->policy->canEdit($story, $input->userId)) {
            throw new StoryNotFoundException;
        }

        $direction = new RelationshipDirection(
            source: CharacterPublicId::tryFrom($input->sourcePublicId) ?? throw new CharacterNotFoundException,
            target: CharacterPublicId::tryFrom($input->targetPublicId) ?? throw new CharacterNotFoundException,
        );

        if (! $this->characters->existAllInStory($story->id, [$direction->source, $direction->target])) {
            throw new CharacterNotFoundException;
        }

        $this->transaction->run(function () use ($story, $input, $direction): void {
            // 作品の行をロックするので、今の記録を読むより先に呼ぶ。後にすると、同時に記録したときに同じ向きの記録が重なる
            $this->stories->touch($story->id);
            $timeline = $this->timelines->findByStoryId($story->id);
            $unit = $timeline->findUnit($input->position) ?? throw new PositionNotFoundException;
            $relationships = new RelationshipTimeline($timeline, $this->relationshipChanges->findByStoryId($story->id));
            $plan = $relationships->planRecording($unit, $direction, $input->label);

            if ($plan->changeToDelete !== null) {
                $this->relationshipChanges->delete($plan->changeToDelete->id);
            }

            if ($plan->addsChange) {
                $this->relationshipChanges->add(new NewRelationshipChange(
                    publicId: $this->publicIdGenerator->generate(),
                    storyId: $story->id,
                    direction: $direction,
                    position: $unit->position,
                    label: $input->label,
                ));
            }
        });
    }
}
