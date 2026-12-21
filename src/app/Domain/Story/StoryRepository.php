<?php

namespace App\Domain\Story;

interface StoryRepository
{
    public function add(NewStory $story): void;
}
