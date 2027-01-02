<?php

use Tests\Feature\Structure\StructureScenario;

beforeEach(function () {
    $this->withoutVite();
});

dataset('構成の操作', [
    '構成を開く' => ['show'],
    'ラインを追加' => ['line'],
    'シークエンスを追加' => ['sequence'],
    'シーンを追加' => ['scene'],
    'ラインを更新' => ['line.update'],
    'シークエンスを更新' => ['sequence.update'],
    'シーンを更新' => ['scene.update'],
    'ラインを削除' => ['line.destroy'],
    'シークエンスを削除' => ['sequence.destroy'],
    'シーンを削除' => ['scene.destroy'],
    'ラインを動かす' => ['line.move'],
    'シークエンスを動かす' => ['sequence.move'],
    'シーンを動かす' => ['scene.move'],
]);

dataset('単位を指す操作', [
    'ラインを更新' => ['line.update'],
    'シークエンスを更新' => ['sequence.update'],
    'シーンを更新' => ['scene.update'],
    'ラインを削除' => ['line.destroy'],
    'シークエンスを削除' => ['sequence.destroy'],
    'シーンを削除' => ['scene.destroy'],
    'ラインを動かす' => ['line.move'],
    'シークエンスを動かす' => ['sequence.move'],
    'シーンを動かす' => ['scene.move'],
]);

test('未ログインならログイン画面へリダイレクトされ、何も変わらない', function (string $action, string $story) {
    StructureScenario::create();
    $before = StructureScenario::snapshot();

    StructureScenario::send($this, $action, story: $story)->assertRedirect('/login');

    expect(StructureScenario::snapshot())->toBe($before);
})->with('構成の操作')->with([
    '作品がある' => [StructureScenario::STORY_ID],
    '作品がない' => ['Zz0Yy1Xx2Ww3Vv4Uu5Tt6'],
]);

// ルートが無くても 404 になるので、404 を確かめるテストでは、正しい URL なら成功することも確かめる
test('{story} が作品の公開 ID と一致しなければ 404 になり、何も変わらない', function (string $action, ?string $value) {
    $scenario = StructureScenario::create();
    $before = StructureScenario::snapshot();
    $this->actingAs($scenario->userA);

    StructureScenario::send($this, $action, story: $value ?? (string) $scenario->story->id)->assertNotFound();

    expect(StructureScenario::snapshot())->toBe($before);

    $valid = StructureScenario::send($this, $action);
    $action === 'show' ? $valid->assertOk() : $valid->assertRedirect(StructureScenario::structurePath());
})->with('構成の操作')->with([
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

test('他人の作品なら 404 になり、何も変わらない', function (string $action, ?string $parent, ?string $unit = null, ?array $payload = null) {
    $scenario = StructureScenario::create();
    $before = StructureScenario::snapshot();
    $target = ['story' => StructureScenario::STORY_ID_OF_B, 'parent' => $parent, 'target' => $unit, 'payload' => $payload];

    $this->actingAs($scenario->userA);
    StructureScenario::send($this, $action, ...$target)->assertNotFound();

    expect(StructureScenario::snapshot())->toBe($before);

    $this->actingAs($scenario->userB);
    $valid = StructureScenario::send($this, $action, ...$target);
    $action === 'show'
        ? $valid->assertOk()
        : $valid->assertRedirect(StructureScenario::structurePath(StructureScenario::STORY_ID_OF_B));
})->with([
    '構成を開く' => ['show', null],
    'ラインを追加' => ['line', null],
    'シークエンスを追加' => ['sequence', StructureScenario::LINE_ID_OF_B],
    'シーンを追加' => ['scene', StructureScenario::SEQUENCE_ID_OF_B],
    'ラインを更新' => ['line.update', null, StructureScenario::LINE_ID_OF_B],
    'シークエンスを更新' => ['sequence.update', null, StructureScenario::SEQUENCE_ID_OF_B],
    'シーンを更新' => ['scene.update', null, StructureScenario::SCENE_ID_OF_B],
    'ラインを削除' => ['line.destroy', null, StructureScenario::LINE_ID_OF_B],
    'シークエンスを削除' => ['sequence.destroy', null, StructureScenario::SEQUENCE_ID_OF_B],
    'シーンを削除' => ['scene.destroy', null, StructureScenario::SCENE_ID_OF_B],
    'ラインを動かす' => ['line.move', null, StructureScenario::LINE_ID_OF_B, ['after' => null]],
    'シークエンスを動かす' => ['sequence.move', null, StructureScenario::SEQUENCE_ID_OF_B, ['line' => StructureScenario::LINE_ID_OF_B, 'after' => null]],
    'シーンを動かす' => ['scene.move', null, StructureScenario::SCENE_ID_OF_B, ['sequence' => StructureScenario::SEQUENCE_ID_OF_B, 'after' => null]],
]);

test('{line}・{sequence} がその作品の単位の公開 ID と一致しなければ 404 になり、何も変わらない', function (string $action, ?string $value) {
    $scenario = StructureScenario::create();
    $before = StructureScenario::snapshot();
    $this->actingAs($scenario->userA);

    $value ??= (string) ($action === 'sequence'
        ? StructureScenario::idOf('lines', StructureScenario::LINE_ID)
        : StructureScenario::idOf('sequences', StructureScenario::SEQUENCE_ID));
    StructureScenario::send($this, $action, parent: $value)->assertNotFound();

    expect(StructureScenario::snapshot())->toBe($before);

    StructureScenario::send($this, $action)->assertRedirect(StructureScenario::structurePath());
})->with([
    '{line} が他人の作品のライン' => ['sequence', StructureScenario::LINE_ID_OF_B],
    '{line} が自分の別の作品のライン' => ['sequence', StructureScenario::OTHER_STORY_LINE_ID],
    '{line} が主キーの数字' => ['sequence', null],
    '{line} が存在しない公開 ID' => ['sequence', 'Zz0Yy1Xx2Ww3Vv4Uu5Tt6'],
    '{line} が英字の大文字・小文字を入れ替えた値' => ['sequence', 'l8VmD3xQtF6rZn1SlB5yW'],
    '{line} が 20 文字' => ['sequence', 'L8vMd3XqTf6RzN1sLb5Y'],
    '{line} が 22 文字' => ['sequence', 'L8vMd3XqTf6RzN1sLb5Yw0'],
    '{line} の末尾に半角スペース' => ['sequence', 'L8vMd3XqTf6RzN1sLb5Yw '],
    '{line} が日本語だけ' => ['sequence', '灯台の街に着く'],
    '{line} が日本語を含む 21 文字' => ['sequence', 'L8vMd3XqTf6RzN1sLb5Yあ'],
    '{sequence} が他人の作品のシークエンス' => ['scene', StructureScenario::SEQUENCE_ID_OF_B],
    '{sequence} が自分の別の作品のシークエンス' => ['scene', StructureScenario::OTHER_STORY_SEQUENCE_ID],
    '{sequence} が主キーの数字' => ['scene', null],
    '{sequence} が存在しない公開 ID' => ['scene', 'Zz0Yy1Xx2Ww3Vv4Uu5Tt6'],
    '{sequence} が英字の大文字・小文字を入れ替えた値' => ['scene', 'q2hGpU7jCw9AqX4vOzK0b'],
    '{sequence} が 20 文字' => ['scene', 'Q2HgPu7JcW9aQx4VoZk0'],
    '{sequence} が 22 文字' => ['scene', 'Q2HgPu7JcW9aQx4VoZk0B0'],
    '{sequence} の末尾に半角スペース' => ['scene', 'Q2HgPu7JcW9aQx4VoZk0B '],
    '{sequence} が日本語だけ' => ['scene', '街の入口'],
    '{sequence} が日本語を含む 21 文字' => ['scene', 'Q2HgPu7JcW9aQx4VoZk0あ'],
]);

test('更新・削除・動かす操作で指した値が、その作品のその種類の単位の公開 ID と一致しなければ 404 になり、何も変わらない', function (string $action, string $case) {
    $scenario = StructureScenario::create();
    $before = StructureScenario::snapshot();
    $unit = explode('.', $action)[0];
    $publicId = StructureScenario::TARGET_IDS[$unit];
    $letters = implode('', range('a', 'z'));
    $value = match ($case) {
        '他人の作品の単位' => [
            'line' => StructureScenario::LINE_ID_OF_B,
            'sequence' => StructureScenario::SEQUENCE_ID_OF_B,
            'scene' => StructureScenario::SCENE_ID_OF_B,
        ][$unit],
        '自分の別の作品の単位' => [
            'line' => StructureScenario::OTHER_STORY_LINE_ID,
            'sequence' => StructureScenario::OTHER_STORY_SEQUENCE_ID,
            'scene' => StructureScenario::OTHER_STORY_SCENE_ID,
        ][$unit],
        '同じ作品のラインか、ラインを指す URL ならシークエンス' => $unit === 'line' ? StructureScenario::SEQUENCE_ID : StructureScenario::LINE_ID,
        '同じ作品のシーンか、シーンを指す URL ならシークエンス' => $unit === 'scene' ? StructureScenario::SEQUENCE_ID : StructureScenario::SCENE_ID,
        '主キーの数字' => (string) StructureScenario::idOf(StructureScenario::TABLES[$unit], $publicId),
        '存在しない公開 ID' => 'Zz0Yy1Xx2Ww3Vv4Uu5Tt6',
        '英字の大文字・小文字を入れ替えた値' => strtr($publicId, $letters.strtoupper($letters), strtoupper($letters).$letters),
        '20 文字' => substr($publicId, 0, 20),
        '22 文字' => $publicId.'0',
        '末尾に半角スペース' => $publicId.' ',
        '日本語だけ' => '灯台の街に着く',
        '日本語を含む 21 文字' => substr($publicId, 0, 20).'あ',
    };
    $this->actingAs($scenario->userA);

    StructureScenario::send($this, $action, target: $value)->assertNotFound();

    expect(StructureScenario::snapshot())->toBe($before);

    StructureScenario::send($this, $action)->assertRedirect(StructureScenario::structurePath());
})->with('単位を指す操作')->with([
    '他人の作品の単位',
    '自分の別の作品の単位',
    '同じ作品のラインか、ラインを指す URL ならシークエンス',
    '同じ作品のシーンか、シーンを指す URL ならシークエンス',
    '主キーの数字',
    '存在しない公開 ID',
    '英字の大文字・小文字を入れ替えた値',
    '20 文字',
    '22 文字',
    '末尾に半角スペース',
    '日本語だけ',
    '日本語を含む 21 文字',
]);

test('ルート名が、合意した URL を指す', function (string $name, array $parameters, string $path) {
    expect(route($name, $parameters, absolute: false))->toBe($path);
})->with([
    '構成を開く' => ['stories.structure.show', ['story' => 's1'], '/stories/s1/structure'],
    'ラインを追加' => ['stories.lines.store', ['story' => 's1'], '/stories/s1/lines'],
    'シークエンスを追加' => ['stories.lines.sequences.store', ['story' => 's1', 'line' => 'l1'], '/stories/s1/lines/l1/sequences'],
    'シーンを追加' => ['stories.sequences.scenes.store', ['story' => 's1', 'sequence' => 'q1'], '/stories/s1/sequences/q1/scenes'],
    'ラインを更新' => ['stories.lines.update', ['story' => 's1', 'line' => 'x1'], '/stories/s1/lines/x1'],
    'シークエンスを更新' => ['stories.sequences.update', ['story' => 's1', 'sequence' => 'x1'], '/stories/s1/sequences/x1'],
    'シーンを更新' => ['stories.scenes.update', ['story' => 's1', 'scene' => 'x1'], '/stories/s1/scenes/x1'],
    'ラインを削除' => ['stories.lines.destroy', ['story' => 's1', 'line' => 'x1'], '/stories/s1/lines/x1'],
    'シークエンスを削除' => ['stories.sequences.destroy', ['story' => 's1', 'sequence' => 'x1'], '/stories/s1/sequences/x1'],
    'シーンを削除' => ['stories.scenes.destroy', ['story' => 's1', 'scene' => 'x1'], '/stories/s1/scenes/x1'],
    'ラインを動かす' => ['stories.lines.move', ['story' => 's1', 'line' => 'x1'], '/stories/s1/lines/x1/position'],
    'シークエンスを動かす' => ['stories.sequences.move', ['story' => 's1', 'sequence' => 'x1'], '/stories/s1/sequences/x1/position'],
    'シーンを動かす' => ['stories.scenes.move', ['story' => 's1', 'scene' => 'x1'], '/stories/s1/scenes/x1/position'],
]);
