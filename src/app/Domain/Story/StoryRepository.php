<?php

namespace App\Domain\Story;

interface StoryRepository
{
    public function add(NewStory $story): void;

    public function find(int $id): ?Story;
}
