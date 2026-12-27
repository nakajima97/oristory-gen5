<?php

use Tests\Feature\Motif\MotifScenario;

beforeEach(function () {
    $this->withoutVite();
});

dataset('モチーフの操作', [
    '一覧' => ['index'],
    '追加' => ['store'],
    '更新' => ['update'],
    '削除' => ['destroy'],
]);

dataset('モチーフを指す操作', [
    '更新' => ['update'],
    '削除' => ['destroy'],
]);

test('未ログインならログイン画面へリダイレクトされ、何も変わらない', function (string $action, string $story) {
    MotifScenario::create();
    $before = MotifScenario::snapshot();

    MotifScenario::send($this, $action, story: $story)->assertRedirect('/login');

    expect(MotifScenario::snapshot())->toBe($before);
})->with('モチーフの操作')->with([
    '作品がある' => [MotifScenario::STORY_ID],
    '作品がない' => ['Zz0Yy1Xx2Ww3Vv4Uu5Tt6'],
]);

// ルートが無くても 404 になるので、404 を確かめるテストでは、正しい URL なら成功することも確かめる
test('{story} が作品の公開 ID と一致しなければ 404 になり、何も変わらない', function (string $action, ?string $value) {
    $scenario = MotifScenario::create();
    $before = MotifScenario::snapshot();
    $this->actingAs($scenario->userA);

    MotifScenario::send($this, $action, story: $value ?? (string) $scenario->story->id)->assertNotFound();

    expect(MotifScenario::snapshot())->toBe($before);

    $valid = MotifScenario::send($this, $action);
    $action === 'index' ? $valid->assertOk() : $valid->assertRedirect(MotifScenario::listPath());
})->with('モチーフの操作')->with([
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
    $scenario = MotifScenario::create();
    $before = MotifScenario::snapshot();
    $target = ['story' => MotifScenario::STORY_ID_OF_B, 'motif' => MotifScenario::MOTIF_ID_OF_B];

    $this->actingAs($scenario->userA);
    MotifScenario::send($this, $action, ...$target)->assertNotFound();

    expect(MotifScenario::snapshot())->toBe($before);

    $this->actingAs($scenario->userB);
    $valid = MotifScenario::send($this, $action, ...$target);
    $action === 'index'
        ? $valid->assertOk()
        : $valid->assertRedirect(MotifScenario::listPath(MotifScenario::STORY_ID_OF_B));
})->with('モチーフの操作');

test('{motif} がその作品のモチーフの公開 ID と一致しなければ 404 になり、何も変わらない', function (string $action, ?string $value) {
    $scenario = MotifScenario::create();
    $before = MotifScenario::snapshot();
    $this->actingAs($scenario->userA);

    MotifScenario::send($this, $action, motif: $value ?? (string) $before['motifs'][0]['id'])->assertNotFound();

    expect(MotifScenario::snapshot())->toBe($before);

    MotifScenario::send($this, $action)->assertRedirect(MotifScenario::listPath());
})->with('モチーフを指す操作')->with([
    '他人の作品のモチーフ' => [MotifScenario::MOTIF_ID_OF_B],
    '自分の別の作品のモチーフ' => [MotifScenario::OTHER_STORY_MOTIF_ID],
    '主キーの数字' => [null],
    '存在しない公開 ID' => ['Zz0Yy1Xx2Ww3Vv4Uu5Tt6'],
    '英字の大文字・小文字を入れ替えた値' => ['k8VmD3xQtF6rZn1SlB5yW'],
    '20 文字（末尾の 1 文字が欠けている）' => ['K8vMd3XqTf6RzN1sLb5Y'],
    '22 文字（末尾に 1 文字多い）' => ['K8vMd3XqTf6RzN1sLb5Yw0'],
    '22 文字（末尾に半角スペース）' => ['K8vMd3XqTf6RzN1sLb5Yw '],
    '日本語だけ' => ['星屑'],
    '日本語を含む 21 文字' => ['K8vMd3XqTf6RzN1sLb5Yあ'],
]);
