<?php

namespace App\Infrastructure\Reference;

use App\Domain\Reference\Reference as ReferenceEntity;
use App\Domain\Reference\ReferencePublicId;
use App\Domain\Reference\ReferenceRepository;
use App\Models\Reference;

class EloquentReferenceRepository implements ReferenceRepository
{
    public function add(ReferenceEntity $reference): void
    {
        Reference::query()->create([
            'public_id' => $reference->publicId->value,
            'story_id' => $reference->storyId,
            'title' => $reference->title,
            'author' => $reference->author,
            'source' => $reference->source,
            'memo' => $reference->memo,
        ]);
    }

    public function findInStory(int $storyId, ReferencePublicId $publicId): ?ReferenceEntity
    {
        $reference = Reference::query()
            ->where('story_id', $storyId)
            ->where('public_id', $publicId->value)
            ->first();

        if ($reference === null) {
            return null;
        }

        return new ReferenceEntity(
            publicId: new ReferencePublicId($reference->public_id),
            storyId: $reference->story_id,
            title: $reference->title,
            author: $reference->author,
            source: $reference->source,
            memo: $reference->memo,
        );
    }

    public function update(ReferenceEntity $reference): void
    {
        Reference::query()
            ->where('public_id', $reference->publicId->value)
            ->update([
                'title' => $reference->title,
                'author' => $reference->author,
                'source' => $reference->source,
                'memo' => $reference->memo,
            ]);
    }

    public function delete(ReferenceEntity $reference): void
    {
        Reference::query()->where('public_id', $reference->publicId->value)->delete();
    }
}
