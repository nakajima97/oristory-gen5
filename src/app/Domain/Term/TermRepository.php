<?php

namespace App\Domain\Term;

interface TermRepository
{
    public function add(Term $term): void;

    /**
     * ほかの作品の用語を指したときも null を返す
     */
    public function findInStory(int $storyId, TermPublicId $publicId): ?Term;

    public function update(Term $term): void;

    public function delete(Term $term): void;
}
