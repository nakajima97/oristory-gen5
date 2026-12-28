<?php

namespace App\Infrastructure\Motif;

use App\Domain\Motif\Motif as MotifEntity;
use App\Domain\Motif\MotifPublicId;
use App\Domain\Motif\MotifRepository;
use App\Models\Motif;

class EloquentMotifRepository implements MotifRepository
{
    public function add(MotifEntity $motif): void
    {
        Motif::query()->create([
            'public_id' => $motif->publicId->value,
            'story_id' => $motif->storyId,
            'name' => $motif->name,
            'description' => $motif->description,
        ]);
    }

    public function findInStory(int $storyId, MotifPublicId $publicId): ?MotifEntity
    {
        $motif = Motif::query()
            ->where('story_id', $storyId)
            ->where('public_id', $publicId->value)
            ->first();

        if ($motif === null) {
            return null;
        }

        return new MotifEntity(
            publicId: new MotifPublicId($motif->public_id),
            storyId: $motif->story_id,
            name: $motif->name,
            description: $motif->description,
        );
    }

    public function update(MotifEntity $motif): void
    {
        Motif::query()
            ->where('public_id', $motif->publicId->value)
            ->update([
                'name' => $motif->name,
                'description' => $motif->description,
            ]);
    }

    public function delete(MotifEntity $motif): void
    {
        Motif::query()->where('public_id', $motif->publicId->value)->delete();
    }
}
