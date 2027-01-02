<?php

namespace App\Infrastructure\Structure;

use App\Domain\Structure\NewLine;
use App\Domain\Structure\NewScene;
use App\Domain\Structure\NewSequence;
use App\Domain\Structure\SiblingOrder;
use App\Domain\Structure\StructureRepository;
use App\Domain\Structure\StructureUnitPublicId;
use App\Models\Line;
use App\Models\Scene;
use App\Models\Sequence;

class EloquentStructureRepository implements StructureRepository
{
    public function findLineIdInStory(int $storyId, StructureUnitPublicId $publicId): ?int
    {
        return Line::query()
            ->where('story_id', $storyId)
            ->where('public_id', $publicId->value)
            ->first(['id'])
            ?->id;
    }

    public function findSequenceIdInStory(int $storyId, StructureUnitPublicId $publicId): ?int
    {
        return Sequence::query()
            ->where('story_id', $storyId)
            ->where('public_id', $publicId->value)
            ->first(['id'])
            ?->id;
    }

    public function findSceneIdInStory(int $storyId, StructureUnitPublicId $publicId): ?int
    {
        return Scene::query()
            ->where('story_id', $storyId)
            ->where('public_id', $publicId->value)
            ->first(['id'])
            ?->id;
    }

    public function appendLine(NewLine $line): void
    {
        Line::query()->create([
            'public_id' => $line->publicId->value,
            'story_id' => $line->storyId,
            'summary' => $line->summary,
            'detail' => $line->detail,
            'sort_order' => 1 + (int) Line::query()->where('story_id', $line->storyId)->max('sort_order'),
        ]);
    }

    public function appendSequence(NewSequence $sequence): void
    {
        Sequence::query()->create([
            'public_id' => $sequence->publicId->value,
            'story_id' => $sequence->storyId,
            'line_id' => $sequence->lineId,
            'summary' => $sequence->summary,
            'detail' => $sequence->detail,
            'sort_order' => 1 + (int) Sequence::query()->where('line_id', $sequence->lineId)->max('sort_order'),
        ]);
    }

    public function appendScene(NewScene $scene): void
    {
        Scene::query()->create([
            'public_id' => $scene->publicId->value,
            'story_id' => $scene->storyId,
            'sequence_id' => $scene->sequenceId,
            'summary' => $scene->summary,
            'detail' => $scene->detail,
            'sort_order' => 1 + (int) Scene::query()->where('sequence_id', $scene->sequenceId)->max('sort_order'),
        ]);
    }

    public function findLineOrderInStory(int $storyId): SiblingOrder
    {
        return new SiblingOrder(array_values(Line::query()
            ->where('story_id', $storyId)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get(['id'])
            ->map(fn (Line $line): int => $line->id)
            ->all()));
    }

    public function findSequenceOrderInLine(int $lineId): SiblingOrder
    {
        return new SiblingOrder(array_values(Sequence::query()
            ->where('line_id', $lineId)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get(['id'])
            ->map(fn (Sequence $sequence): int => $sequence->id)
            ->all()));
    }

    public function findSceneOrderInSequence(int $sequenceId): SiblingOrder
    {
        return new SiblingOrder(array_values(Scene::query()
            ->where('sequence_id', $sequenceId)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get(['id'])
            ->map(fn (Scene $scene): int => $scene->id)
            ->all()));
    }

    public function saveLineOrder(SiblingOrder $order): void
    {
        foreach ($order->ids as $index => $id) {
            Line::query()->whereKey($id)->update(['sort_order' => $index + 1]);
        }
    }

    public function saveSequenceOrderInLine(int $lineId, SiblingOrder $order): void
    {
        foreach ($order->ids as $index => $id) {
            Sequence::query()->whereKey($id)->update(['line_id' => $lineId, 'sort_order' => $index + 1]);
        }
    }

    public function saveSceneOrderInSequence(int $sequenceId, SiblingOrder $order): void
    {
        foreach ($order->ids as $index => $id) {
            Scene::query()->whereKey($id)->update(['sequence_id' => $sequenceId, 'sort_order' => $index + 1]);
        }
    }

    public function updateLine(int $id, string $summary, ?string $detail): void
    {
        Line::query()->whereKey($id)->update(['summary' => $summary, 'detail' => $detail]);
    }

    public function updateSequence(int $id, string $summary, ?string $detail): void
    {
        Sequence::query()->whereKey($id)->update(['summary' => $summary, 'detail' => $detail]);
    }

    public function updateScene(int $id, string $summary, ?string $detail): void
    {
        Scene::query()->whereKey($id)->update(['summary' => $summary, 'detail' => $detail]);
    }

    public function deleteLine(int $id): void
    {
        // 中のシークエンスとシーンは、外部キーの ON DELETE CASCADE で消える
        Line::query()->whereKey($id)->delete();
    }

    public function deleteSequence(int $id): void
    {
        // 中のシーンは、外部キーの ON DELETE CASCADE で消える
        Sequence::query()->whereKey($id)->delete();
    }

    public function deleteScene(int $id): void
    {
        Scene::query()->whereKey($id)->delete();
    }
}
