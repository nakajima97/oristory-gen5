<?php

namespace App\Domain\Structure;

interface StructureRepository
{
    /**
     * ほかの作品のラインを指したときも null を返す
     */
    public function findLineIdInStory(int $storyId, StructureUnitPublicId $publicId): ?int;

    /**
     * ほかの作品のシークエンスを指したときも null を返す
     */
    public function findSequenceIdInStory(int $storyId, StructureUnitPublicId $publicId): ?int;

    /**
     * 作品の最後のラインにする
     */
    public function appendLine(NewLine $line): void;

    /**
     * ラインの最後のシークエンスにする
     */
    public function appendSequence(NewSequence $sequence): void;

    /**
     * シークエンスの最後のシーンにする
     */
    public function appendScene(NewScene $scene): void;
}
