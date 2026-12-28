<?php

namespace App\Domain\Motif;

interface MotifRepository
{
    public function add(Motif $motif): void;

    /**
     * ほかの作品のモチーフを指したときも null を返す
     */
    public function findInStory(int $storyId, MotifPublicId $publicId): ?Motif;

    public function update(Motif $motif): void;

    public function delete(Motif $motif): void;
}
