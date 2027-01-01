<?php

namespace App\Domain\Character;

use RuntimeException;

/**
 * 別の作品に属する登場人物にも使う
 */
class CharacterNotFoundException extends RuntimeException {}
