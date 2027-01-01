<?php

namespace App\Domain\Character;

interface CharacterRepository
{
    public function add(NewCharacter $character): void;

    /**
     * 別の作品に属する登場人物は返さない
     */
    public function findInStory(int $storyId, CharacterPublicId $publicId): ?Character;

    public function update(Character $character): void;
}
