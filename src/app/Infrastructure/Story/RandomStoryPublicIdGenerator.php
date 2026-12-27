<?php

namespace App\Infrastructure\Story;

use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryPublicIdGenerator;
use Illuminate\Support\Str;

class RandomStoryPublicIdGenerator implements StoryPublicIdGenerator
{
    public function generate(): StoryPublicId
    {
        return new StoryPublicId(Str::random(StoryPublicId::LENGTH));
    }
}
