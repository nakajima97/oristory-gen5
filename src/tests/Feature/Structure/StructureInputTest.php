<?php

use Tests\Feature\Structure\StructureScenario;

beforeEach(function () {
    $this->withoutVite();
});

dataset('構成の入力を送る操作', [
    'ラインを追加' => ['line'],
    'シークエンスを追加' => ['sequence'],
    'シーンを追加' => ['scene'],
    'ラインを更新' => ['line.update'],
    'シークエンスを更新' => ['sequence.update'],
    'シーンを更新' => ['scene.update'],
]);

test('前後の空白は削って保存され、詳細の途中の改行と空行は残る', function (string $action) {
    $scenario = StructureScenario::create();

    $this->actingAs($scenario->userA);
    StructureScenario::send($this, $action, payload: [
        'summary' => "\n　 \t霧の夜\t 　\n",
        'detail' => "\n　 \t一行目\n二行目\n\n四行目\t 　\n",
    ])->assertRedirect(StructureScenario::structurePath())->assertSessionHasNoErrors();

    expect(StructureScenario::writtenRow($action))->toMatchArray([
        'summary' => '霧の夜',
        'detail' => "一行目\n二行目\n\n四行目",
    ]);
})->with('構成の入力を送る操作');

test('空白だけの詳細は null になる', function (string $action, string $blank) {
    $scenario = StructureScenario::create();

    $this->actingAs($scenario->userA);
    StructureScenario::send($this, $action, payload: ['summary' => '霧の夜', 'detail' => $blank])
        ->assertRedirect(StructureScenario::structurePath())
        ->assertSessionHasNoErrors();

    expect(StructureScenario::writtenRow($action))->toMatchArray(['summary' => '霧の夜', 'detail' => null]);
})->with('構成の入力を送る操作')->with([
    '半角スペース' => ['   '],
    '全角スペース' => ['　　'],
    'タブと改行' => ["\t\n\n"],
]);

test('概要 255 文字・詳細 10,000 文字（全角）ちょうどまで、前後の空白を削った後で数えて保存できる', function (string $action, string $before, string $after) {
    $scenario = StructureScenario::create();
    $expected = ['summary' => str_repeat('あ', 255), 'detail' => str_repeat('い', 10000)];

    $this->actingAs($scenario->userA);
    StructureScenario::send(
        $this,
        $action,
        payload: array_map(fn (string $value): string => $before.$value.$after, $expected),
    )->assertRedirect(StructureScenario::structurePath())->assertSessionHasNoErrors();

    expect(StructureScenario::writtenRow($action))->toMatchArray($expected);
})->with('構成の入力を送る操作')->with([
    'ちょうど' => ['', ''],
    '前後に空白がある' => ['　　 ', " \t\n"],
]);

test('入力の決まりに合わなければエラーになり、構成も作品の updated_at も変わらない', function (string $action, array $invalid, array $errors) {
    $scenario = StructureScenario::create();
    $before = StructureScenario::snapshot();

    $this->actingAs($scenario->userA);
    StructureScenario::send($this, $action, payload: [...StructureScenario::INPUT, ...$invalid])
        ->assertRedirect(StructureScenario::structurePath())
        ->assertSessionHasErrors($errors);

    expect(StructureScenario::snapshot())->toBe($before);
})->with('構成の入力を送る操作')->with([
    '概要が空' => [['summary' => ''], ['summary' => '概要を入力してください']],
    '概要が半角スペースだけ' => [['summary' => '   '], ['summary' => '概要を入力してください']],
    '概要が全角スペースだけ' => [['summary' => '　　'], ['summary' => '概要を入力してください']],
    '概要がタブと改行だけ' => [['summary' => "\t\n"], ['summary' => '概要を入力してください']],
    '概要が 256 文字' => [['summary' => str_repeat('あ', 256)], ['summary' => '概要は255文字以内で入力してください']],
    '詳細が 10,001 文字' => [['detail' => str_repeat('あ', 10001)], ['detail' => '詳細は10,000文字以内で入力してください']],
]);
