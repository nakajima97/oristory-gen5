<?php

use App\Domain\Structure\SiblingOrder;

test('指定した単位のすぐ後ろか先頭に置かれ、ほかの単位どうしの前後は変わらない', function (array $ids, int $id, ?int $afterId, array $expected) {
    expect((new SiblingOrder($ids))->place($id, $afterId)?->ids)->toBe($expected);
})->with([
    '後ろへ' => [[30, 10, 20], 30, 10, [10, 30, 20]],
    '最後へ' => [[30, 10, 20], 30, 20, [10, 20, 30]],
    '前へ' => [[30, 10, 20], 20, 30, [30, 20, 10]],
    '先頭へ' => [[30, 10, 20], 20, null, [20, 30, 10]],
    '今と同じ位置' => [[30, 10, 20], 10, 30, [30, 10, 20]],
    '別の親から途中へ' => [[30, 10], 40, 30, [30, 40, 10]],
    '別の親から空の親へ' => [[], 40, null, [40]],
]);

test('すぐ前に来る単位が、並びの中のほかの単位でなければ置けない', function (int $afterId) {
    expect((new SiblingOrder([30, 10, 20]))->place(10, $afterId))->toBeNull();
})->with([
    '並びに無い単位' => [99],
    '動かす単位自身' => [10],
]);
