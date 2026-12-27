<?php

namespace App\Domain\Story;

interface StoryRepository
{
    public function add(NewStory $story): void;

    public function find(int $id): ?Story;

    /**
     * 作品の最終更新を現在の時刻にする
     */
    public function touch(int $id): void;
}
