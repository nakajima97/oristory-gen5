<?php

use Tests\Feature\Reference\ReferenceScenario;

beforeEach(function () {
    $this->withoutVite();
});

dataset('参考文献の入力を送る操作', [
    '追加' => ['store'],
    '更新' => ['update'],
]);

/**
 * @return array<string, mixed>
 */
function sentReferenceRow(string $action): array
{
    $rows = ReferenceScenario::referenceRows();

    return $action === 'store' ? $rows[count($rows) - 1] : $rows[0];
}

test('前後の空白は削って保存され、出典とメモの途中の改行と空行は残る', function (string $action) {
    $scenario = ReferenceScenario::create();

    $this->actingAs($scenario->userA);
    ReferenceScenario::send($this, $action, payload: [
        'title' => "\n　 \t古い塔の写真集\t 　\n",
        'author' => "\n　 \t北川 守\t 　\n",
        'source' => "\n　 \t港町書房\n2019年\n\np.42\t 　\n",
        'memo' => "\n　 \t一行目\n二行目\n\n四行目\t 　\n",
    ])->assertRedirect(ReferenceScenario::listPath())->assertSessionHasNoErrors();

    expect(sentReferenceRow($action))->toMatchArray([
        'title' => '古い塔の写真集',
        'author' => '北川 守',
        'source' => "港町書房\n2019年\n\np.42",
        'memo' => "一行目\n二行目\n\n四行目",
    ]);
})->with('参考文献の入力を送る操作');

test('空白だけの著者・出典・メモは null になる', function (string $action, string $blank) {
    $scenario = ReferenceScenario::create();

    $this->actingAs($scenario->userA);
    ReferenceScenario::send($this, $action, payload: [
        'title' => '古い塔の写真集',
        'author' => $blank,
        'source' => $blank,
        'memo' => $blank,
    ])->assertRedirect(ReferenceScenario::listPath())->assertSessionHasNoErrors();

    expect(sentReferenceRow($action))->toMatchArray([
        'title' => '古い塔の写真集',
        'author' => null,
        'source' => null,
        'memo' => null,
    ]);
})->with('参考文献の入力を送る操作')->with([
    '半角スペース' => ['   '],
    '全角スペース' => ['　　'],
    'タブと改行' => ["\t\n\n"],
]);

test('タイトルと著者 255 文字・出典 2,000 文字・メモ 10,000 文字（全角）ちょうどまで、前後の空白を削った後で数えて保存できる', function (string $action, string $before, string $after) {
    $scenario = ReferenceScenario::create();
    $expected = [
        'title' => str_repeat('あ', 255),
        'author' => str_repeat('い', 255),
        'source' => str_repeat('う', 2000),
        'memo' => str_repeat('え', 10000),
    ];

    $this->actingAs($scenario->userA);
    ReferenceScenario::send(
        $this,
        $action,
        payload: array_map(fn (string $value): string => $before.$value.$after, $expected),
    )->assertRedirect(ReferenceScenario::listPath())->assertSessionHasNoErrors();

    expect(sentReferenceRow($action))->toMatchArray($expected);
})->with('参考文献の入力を送る操作')->with([
    'ちょうど' => ['', ''],
    '前後に空白がある' => ['　　 ', " \t\n"],
]);

test('出典の形式は問わず、そのまま保存できる', function (string $action, string $source) {
    $scenario = ReferenceScenario::create();

    $this->actingAs($scenario->userA);
    ReferenceScenario::send($this, $action, payload: [
        'title' => '古い塔の写真集',
        'author' => '',
        'source' => $source,
        'memo' => '',
    ])->assertRedirect(ReferenceScenario::listPath())->assertSessionHasNoErrors();

    expect(sentReferenceRow($action))->toMatchArray(['title' => '古い塔の写真集', 'source' => $source]);
})->with('参考文献の入力を送る操作')->with([
    'URL だけ' => ['https://example.com/a?b=1#c'],
    'URL を含まない文章' => ['港町書房、2019年、p.42'],
    'javascript: で始まる文字列' => ['javascript:alert(1)'],
]);

test('入力の決まりに合わなければエラーになり、参考文献も作品の updated_at も変わらない', function (string $action, array $invalid, array $errors) {
    $scenario = ReferenceScenario::create();
    $before = ReferenceScenario::snapshot();

    $this->actingAs($scenario->userA);
    ReferenceScenario::send($this, $action, payload: [
        'title' => '古い塔の写真集',
        'author' => '北川 守',
        'source' => '港町書房',
        'memo' => 'メモ',
        ...$invalid,
    ])
        ->assertRedirect(ReferenceScenario::listPath())
        ->assertSessionHasErrors($errors);

    expect(ReferenceScenario::snapshot())->toBe($before);
})->with('参考文献の入力を送る操作')->with([
    'タイトルが空' => [['title' => ''], ['title' => 'タイトルを入力してください']],
    'タイトルが半角スペースだけ' => [['title' => '   '], ['title' => 'タイトルを入力してください']],
    'タイトルが全角スペースだけ' => [['title' => '　　'], ['title' => 'タイトルを入力してください']],
    'タイトルがタブと改行だけ' => [['title' => "\t\n"], ['title' => 'タイトルを入力してください']],
    'タイトルが 256 文字' => [['title' => str_repeat('あ', 256)], ['title' => 'タイトルは255文字以内で入力してください']],
    '著者が 256 文字' => [['author' => str_repeat('あ', 256)], ['author' => '著者は255文字以内で入力してください']],
    '出典が 2,001 文字' => [['source' => str_repeat('あ', 2001)], ['source' => '出典は2,000文字以内で入力してください']],
    'メモが 10,001 文字' => [['memo' => str_repeat('あ', 10001)], ['memo' => 'メモは10,000文字以内で入力してください']],
]);
