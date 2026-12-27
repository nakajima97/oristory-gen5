<?php

namespace App\Domain\Story;

interface StoryPublicIdGenerator
{
    public function generate(): StoryPublicId;
}
