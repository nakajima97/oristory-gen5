<?php

use Tests\Feature\Term\TermScenario;

beforeEach(function () {
    $this->withoutVite();
});

dataset('用語の操作', [
    '一覧' => ['index'],
    '追加' => ['store'],
    '更新' => ['update'],
    '削除' => ['destroy'],
]);

dataset('用語を指す操作', [
    '更新' => ['update'],
    '削除' => ['destroy'],
]);

test('未ログインならログイン画面へリダイレクトされ、何も変わらない', function (string $action, string $story) {
    TermScenario::create();
    $before = TermScenario::snapshot();

    TermScenario::send($this, $action, story: $story)->assertRedirect('/login');

    expect(TermScenario::snapshot())->toBe($before);
})->with('用語の操作')->with([
    '作品がある' => [TermScenario::STORY_ID],
    '作品がない' => ['Zz0Yy1Xx2Ww3Vv4Uu5Tt6'],
]);

// ルートが無くても 404 になるので、404 を確かめるテストでは、正しい URL なら成功することも確かめる
test('{story} が作品の公開 ID と一致しなければ 404 になり、何も変わらない', function (string $action, ?string $value) {
    $scenario = TermScenario::create();
    $before = TermScenario::snapshot();
    $this->actingAs($scenario->userA);

    TermScenario::send($this, $action, story: $value ?? (string) $scenario->story->id)->assertNotFound();

    expect(TermScenario::snapshot())->toBe($before);

    $valid = TermScenario::send($this, $action);
    $action === 'index' ? $valid->assertOk() : $valid->assertRedirect(TermScenario::listPath());
})->with('用語の操作')->with([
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
    $scenario = TermScenario::create();
    $before = TermScenario::snapshot();
    $target = ['story' => TermScenario::STORY_ID_OF_B, 'term' => TermScenario::TERM_ID_OF_B];

    $this->actingAs($scenario->userA);
    TermScenario::send($this, $action, ...$target)->assertNotFound();

    expect(TermScenario::snapshot())->toBe($before);

    $this->actingAs($scenario->userB);
    $valid = TermScenario::send($this, $action, ...$target);
    $action === 'index'
        ? $valid->assertOk()
        : $valid->assertRedirect(TermScenario::listPath(TermScenario::STORY_ID_OF_B));
})->with('用語の操作');

test('{term} がその作品の用語の公開 ID と一致しなければ 404 になり、何も変わらない', function (string $action, ?string $value) {
    $scenario = TermScenario::create();
    $before = TermScenario::snapshot();
    $this->actingAs($scenario->userA);

    TermScenario::send($this, $action, term: $value ?? (string) $before['terms'][0]['id'])->assertNotFound();

    expect(TermScenario::snapshot())->toBe($before);

    TermScenario::send($this, $action)->assertRedirect(TermScenario::listPath());
})->with('用語を指す操作')->with([
    '他人の作品の用語' => [TermScenario::TERM_ID_OF_B],
    '自分の別の作品の用語' => [TermScenario::OTHER_STORY_TERM_ID],
    '主キーの数字' => [null],
    '存在しない公開 ID' => ['Zz0Yy1Xx2Ww3Vv4Uu5Tt6'],
    '英字の大文字・小文字を入れ替えた値' => ['k8VmD3xQtF6rZn1SlB5yW'],
    '20 文字（末尾の 1 文字が欠けている）' => ['K8vMd3XqTf6RzN1sLb5Y'],
    '22 文字（末尾に 1 文字多い）' => ['K8vMd3XqTf6RzN1sLb5Yw0'],
    '22 文字（末尾に半角スペース）' => ['K8vMd3XqTf6RzN1sLb5Yw '],
    '日本語だけ' => ['灯守'],
    '日本語を含む 21 文字' => ['K8vMd3XqTf6RzN1sLb5Yあ'],
]);
