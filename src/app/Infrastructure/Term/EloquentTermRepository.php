<?php

namespace App\Infrastructure\Term;

use App\Domain\Term\Term as TermEntity;
use App\Domain\Term\TermPublicId;
use App\Domain\Term\TermRepository;
use App\Models\Term;

class EloquentTermRepository implements TermRepository
{
    public function add(TermEntity $term): void
    {
        Term::query()->create([
            'public_id' => $term->publicId->value,
            'story_id' => $term->storyId,
            'name' => $term->name,
            'reading' => $term->reading,
            'description' => $term->description,
        ]);
    }

    public function findInStory(int $storyId, TermPublicId $publicId): ?TermEntity
    {
        $term = Term::query()
            ->where('story_id', $storyId)
            ->where('public_id', $publicId->value)
            ->first();

        if ($term === null) {
            return null;
        }

        return new TermEntity(
            publicId: new TermPublicId($term->public_id),
            storyId: $term->story_id,
            name: $term->name,
            reading: $term->reading,
            description: $term->description,
        );
    }

    public function update(TermEntity $term): void
    {
        Term::query()
            ->where('public_id', $term->publicId->value)
            ->update([
                'name' => $term->name,
                'reading' => $term->reading,
                'description' => $term->description,
            ]);
    }

    public function delete(TermEntity $term): void
    {
        Term::query()->where('public_id', $term->publicId->value)->delete();
    }
}
