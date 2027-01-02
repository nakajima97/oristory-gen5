<?php

use App\Domain\Structure\StructureUnitPublicId;

test('半角英数字 21 文字の値から公開 ID を作れる', function () {
    expect(StructureUnitPublicId::tryFrom('q7RkZ2mWc9TbX4LpVn8Ys')?->value)->toBe('q7RkZ2mWc9TbX4LpVn8Ys');
});

test('形式の合わない値からは公開 ID を作れない', function (string $value) {
    expect(StructureUnitPublicId::tryFrom($value))->toBeNull();
    expect(fn () => new StructureUnitPublicId($value))->toThrow(InvalidArgumentException::class);
})->with([
    '空' => [''],
    '20 文字' => ['q7RkZ2mWc9TbX4LpVn8Y'],
    '22 文字' => ['q7RkZ2mWc9TbX4LpVn8Ys0'],
    '末尾に改行' => ["q7RkZ2mWc9TbX4LpVn8Ys\n"],
    '記号を含む 21 文字' => ['q7RkZ2mWc9TbX4LpVn8Y-'],
    '日本語を含む 21 文字' => ['q7RkZ2mWc9TbX4LpVn8Yあ'],
]);
