<?php

namespace App\Domain\Character;

interface CharacterRepository
{
    public function add(NewCharacter $character): void;

    /**
     * 別の作品に属する登場人物は返さない
     */
    public function findInStory(int $storyId, CharacterPublicId $publicId): ?Character;

    /**
     * 1 人でも、存在しないか別の作品に属していれば false を返す
     *
     * @param  list<CharacterPublicId>  $publicIds  重なりがないもの
     */
    public function existAllInStory(int $storyId, array $publicIds): bool;

    public function update(Character $character): void;
}
