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
     * ほかの作品のシーンを指したときも null を返す
     */
    public function findSceneIdInStory(int $storyId, StructureUnitPublicId $publicId): ?int;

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

    public function findLineOrderInStory(int $storyId): SiblingOrder;

    public function findSequenceOrderInLine(int $lineId): SiblingOrder;

    public function findSceneOrderInSequence(int $sequenceId): SiblingOrder;

    public function saveLineOrder(SiblingOrder $order): void;

    /**
     * 別のラインにあったシークエンスは、このラインへ移す
     */
    public function saveSequenceOrderInLine(int $lineId, SiblingOrder $order): void;

    /**
     * 別のシークエンスにあったシーンは、このシークエンスへ移す
     */
    public function saveSceneOrderInSequence(int $sequenceId, SiblingOrder $order): void;

    public function updateLine(int $id, string $summary, ?string $detail): void;

    public function updateSequence(int $id, string $summary, ?string $detail): void;

    public function updateScene(int $id, string $summary, ?string $detail): void;

    /**
     * 中のシークエンスとシーンも削除する
     */
    public function deleteLine(int $id): void;

    /**
     * 中のシーンも削除する
     */
    public function deleteSequence(int $id): void;

    public function deleteScene(int $id): void;
}
