<?php

use Tests\Feature\Character\CharacterScenario;

beforeEach(function () {
    $this->withoutVite();
});

dataset('登場人物の操作', [
    '一覧' => ['index'],
    '追加ページ' => ['create'],
    '追加' => ['store'],
    '詳細' => ['show'],
    '更新' => ['update'],
]);

dataset('登場人物を指す操作', [
    '詳細' => ['show'],
    '更新' => ['update'],
]);

test('未ログインならログイン画面へリダイレクトされ、何も変わらない', function (string $action, string $story) {
    CharacterScenario::create();
    $before = CharacterScenario::snapshot();

    CharacterScenario::send($this, $action, story: $story)->assertRedirect('/login');

    expect(CharacterScenario::snapshot())->toBe($before);
})->with('登場人物の操作')->with([
    '作品がある' => [CharacterScenario::STORY_ID],
    '作品がない' => ['Zz0Yy1Xx2Ww3Vv4Uu5Tt6'],
]);

// ルートが無くても 404 になるので、404 を確かめるテストでは、正しい URL なら成功することも確かめる
test('{story} が作品の公開 ID と一致しなければ 404 になり、何も変わらない', function (string $action, ?string $value) {
    $scenario = CharacterScenario::create();
    $before = CharacterScenario::snapshot();
    $this->actingAs($scenario->userA);

    CharacterScenario::send($this, $action, story: $value ?? (string) $scenario->story->id)->assertNotFound();

    expect(CharacterScenario::snapshot())->toBe($before);

    CharacterScenario::assertSucceeded(CharacterScenario::send($this, $action), $action);
})->with('登場人物の操作')->with([
    '主キーの数字' => [null],
    '存在しない公開 ID' => ['Zz0Yy1Xx2Ww3Vv4Uu5Tt6'],
    '英字の大文字・小文字を入れ替えた値' => ['Q7rKz2MwC9tBx4lPvN8yS'],
    '20 文字（末尾の 1 文字が欠けている）' => ['q7RkZ2mWc9TbX4LpVn8Y'],
    '22 文字（末尾に 1 文字多い）' => ['q7RkZ2mWc9TbX4LpVn8Ys0'],
    // MySQL の ascii_bin は末尾の空白を無視して比べるので、DB の比較だけに任せると一致してしまう
    '22 文字（末尾に半角スペース）' => ['q7RkZ2mWc9TbX4LpVn8Ys '],
    '日本語だけ' => ['星降る街の記録'],
    '日本語を含む 21 文字' => ['q7RkZ2mWc9TbX4LpVn8Yあ'],
]);

test('他人の作品なら 404 になり、何も変わらない', function (string $action) {
    $scenario = CharacterScenario::create();
    $before = CharacterScenario::snapshot();
    $target = ['story' => CharacterScenario::STORY_ID_OF_B, 'character' => CharacterScenario::CHARACTER_ID_OF_B];

    $this->actingAs($scenario->userA);
    CharacterScenario::send($this, $action, ...$target)->assertNotFound();

    expect(CharacterScenario::snapshot())->toBe($before);

    $this->actingAs($scenario->userB);
    CharacterScenario::assertSucceeded(CharacterScenario::send($this, $action, ...$target), $action, ...$target);
})->with('登場人物の操作');

test('{character} がその作品の登場人物の公開 ID と一致しなければ 404 になり、何も変わらない', function (string $action, ?string $value) {
    $scenario = CharacterScenario::create();
    $before = CharacterScenario::snapshot();
    $this->actingAs($scenario->userA);

    CharacterScenario::send($this, $action, character: $value ?? (string) $before['characters'][0]['id'])
        ->assertNotFound();

    expect(CharacterScenario::snapshot())->toBe($before);

    CharacterScenario::assertSucceeded(CharacterScenario::send($this, $action), $action);
})->with('登場人物を指す操作')->with([
    '他人の作品の登場人物' => [CharacterScenario::CHARACTER_ID_OF_B],
    '自分の別の作品の登場人物' => [CharacterScenario::OTHER_STORY_CHARACTER_ID],
    '主キーの数字' => [null],
    '存在しない公開 ID' => ['Zz0Yy1Xx2Ww3Vv4Uu5Tt6'],
    '英字の大文字・小文字を入れ替えた値' => ['c8VkP3tZrW6yNj1BqX5lG'],
    '20 文字（末尾の 1 文字が欠けている）' => ['C8vKp3TzRw6YnJ1bQx5L'],
    '22 文字（末尾に 1 文字多い）' => ['C8vKp3TzRw6YnJ1bQx5Lg0'],
    '22 文字（末尾に半角スペース）' => ['C8vKp3TzRw6YnJ1bQx5Lg '],
    '日本語だけ' => ['水瀬澪'],
    '日本語を含む 21 文字' => ['C8vKp3TzRw6YnJ1bQx5Lあ'],
]);
