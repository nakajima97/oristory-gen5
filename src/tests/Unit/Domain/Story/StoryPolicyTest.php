<?php

use App\Domain\Story\Story;
use App\Domain\Story\StoryPolicy;
use App\Domain\Story\StoryPublicId;

test('作品を見られるのは持ち主だけ', function (int $userId, bool $expected) {
    $story = new Story(
        id: 10,
        publicId: new StoryPublicId('q7RkZ2mWc9TbX4LpVn8Ys'),
        ownerId: 1,
        title: '星降る街の記録',
        updatedAt: new DateTimeImmutable('2026-12-20 09:05:00'),
    );

    expect((new StoryPolicy)->canView($story, $userId))->toBe($expected);
})->with([
    '持ち主' => [1, true],
    '別のユーザー' => [2, false],
]);

test('作品を編集できるのは持ち主だけ', function (int $userId, bool $expected) {
    $story = new Story(
        id: 10,
        publicId: new StoryPublicId('q7RkZ2mWc9TbX4LpVn8Ys'),
        ownerId: 1,
        title: '星降る街の記録',
        updatedAt: new DateTimeImmutable('2026-12-20 09:05:00'),
    );

    expect((new StoryPolicy)->canEdit($story, $userId))->toBe($expected);
})->with([
    '持ち主' => [1, true],
    '別のユーザー' => [2, false],
]);
