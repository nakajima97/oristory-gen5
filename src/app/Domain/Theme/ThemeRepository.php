<?php

namespace App\Domain\Theme;

interface ThemeRepository
{
    public function findByStoryId(int $storyId): ?Theme;

    /**
     * 作品のテーマがまだ無ければ作り、あれば置き換える
     */
    public function save(Theme $theme): void;
}
