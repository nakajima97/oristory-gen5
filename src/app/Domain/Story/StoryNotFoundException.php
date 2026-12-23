<?php

namespace App\Domain\Story;

use RuntimeException;

/**
 * 閲覧できない作品にも使う。作品が存在するかどうかを、持ち主以外に知らせないため
 */
class StoryNotFoundException extends RuntimeException {}
