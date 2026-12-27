<?php

namespace App\Domain\Era;

interface EraRepository
{
    public function findByStoryId(int $storyId): ?Era;

    /**
     * 作品の時代背景がまだ無ければ作り、あれば置き換える
     */
    public function save(Era $era): void;
}
