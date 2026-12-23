<?php

namespace App\Data\Story;

use Spatie\LaravelData\Data;

class StoryDetailData extends Data
{
    public function __construct(
        public string $title,
        /** Asia/Tokyo の「YYYY/MM/DD HH:mm」 */
        public string $updatedAt,
    ) {}
}
