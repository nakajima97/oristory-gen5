<?php

namespace App\Infrastructure\Theme;

use App\Domain\Theme\Theme as ThemeEntity;
use App\Domain\Theme\ThemeRepository;
use App\Models\Theme;

class EloquentThemeRepository implements ThemeRepository
{
    public function findByStoryId(int $storyId): ?ThemeEntity
    {
        $theme = Theme::query()->where('story_id', $storyId)->first();

        if ($theme === null) {
            return null;
        }

        return new ThemeEntity(
            storyId: $theme->story_id,
            summary: $theme->summary,
            description: $theme->description,
        );
    }

    public function save(ThemeEntity $theme): void
    {
        Theme::query()->updateOrCreate(
            ['story_id' => $theme->storyId],
            ['summary' => $theme->summary, 'description' => $theme->description],
        );
    }
}
