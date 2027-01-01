<?php

namespace App\Domain\Reference;

interface ReferenceRepository
{
    public function add(Reference $reference): void;

    /**
     * ほかの作品の参考文献を指したときも null を返す
     */
    public function findInStory(int $storyId, ReferencePublicId $publicId): ?Reference;

    public function update(Reference $reference): void;

    public function delete(Reference $reference): void;
}
