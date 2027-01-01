<?php

use Tests\Feature\Character\CharacterScenario;

beforeEach(function () {
    $this->withoutVite();
});

dataset('登場人物の入力を送る操作', [
    '追加' => ['store'],
    '更新' => ['update'],
]);

dataset('登場人物の入力のエラー', function () {
    foreach ([
        '空' => '',
        '半角スペースだけ' => '   ',
        '全角スペースだけ' => '　　',
        'タブと改行だけ' => "\t\n",
    ] as $case => $name) {
        yield "名前が{$case}" => [['name' => $name], ['name' => '名前を入力してください']];
    }

    yield '名前が 101 文字' => [
        ['name' => str_repeat('あ', 101)],
        ['name' => '名前は100文字以内で入力してください'],
    ];

    foreach (CharacterScenario::TEXT_FIELDS as $field => $label) {
        yield "{$label}が 10,001 文字" => [
            [$field => str_repeat('あ', 10001)],
            [$field => "{$label}は10,000文字以内で入力してください"],
        ];
    }
});

test('前後の空白は削って保存され、途中の改行と空行は残る', function (string $action) {
    $scenario = CharacterScenario::create();

    $this->actingAs($scenario->userA);
    $response = CharacterScenario::send($this, $action, payload: [
        'name' => "\n　 \t水瀬 澪\t 　\n",
        ...CharacterScenario::textFields("\n　 \t一行目\n二行目\n\n四行目\t 　\n"),
    ]);

    CharacterScenario::assertSucceeded($response, $action);
    expect(CharacterScenario::sentRow($action))->toMatchArray([
        'name' => '水瀬 澪',
        ...CharacterScenario::toColumns(CharacterScenario::textFields("一行目\n二行目\n\n四行目")),
    ]);
})->with('登場人物の入力を送る操作');

test('9 項目は、空白だけなら null になる', function (string $action, string $blank) {
    $scenario = CharacterScenario::create();

    $this->actingAs($scenario->userA);
    $response = CharacterScenario::send($this, $action, payload: [
        'name' => '灯台守',
        ...CharacterScenario::textFields($blank),
    ]);

    CharacterScenario::assertSucceeded($response, $action);
    expect(CharacterScenario::sentRow($action))->toMatchArray([
        'name' => '灯台守',
        ...CharacterScenario::toColumns(CharacterScenario::textFields(null)),
    ]);
})->with('登場人物の入力を送る操作')->with([
    '半角スペース' => ['   '],
    '全角スペース' => ['　　'],
    'タブと改行' => ["\t\n\n"],
]);

test('名前 100 文字・9 項目 10,000 文字（全角）ちょうどまで、前後の空白を削った後で数えて保存できる', function (string $action, string $before, string $after) {
    $scenario = CharacterScenario::create();
    $name = str_repeat('あ', 100);
    $text = str_repeat('い', 10000);

    $this->actingAs($scenario->userA);
    $response = CharacterScenario::send($this, $action, payload: [
        'name' => $before.$name.$after,
        ...CharacterScenario::textFields($before.$text.$after),
    ]);

    CharacterScenario::assertSucceeded($response, $action);
    expect(CharacterScenario::sentRow($action))->toMatchArray([
        'name' => $name,
        ...CharacterScenario::toColumns(CharacterScenario::textFields($text)),
    ]);
})->with('登場人物の入力を送る操作')->with([
    'ちょうど' => ['', ''],
    '前後に空白がある' => ['　　 ', " \t\n"],
]);

test('入力の決まりに合わなければエラーになり、登場人物も作品の updated_at も変わらない', function (string $action, array $invalid, array $errors) {
    $scenario = CharacterScenario::create();
    $before = CharacterScenario::snapshot();

    $this->actingAs($scenario->userA);
    CharacterScenario::send($this, $action, payload: [...CharacterScenario::payload(), ...$invalid])
        ->assertRedirect(CharacterScenario::formPath($action))
        ->assertSessionHasErrors($errors);

    expect(CharacterScenario::snapshot())->toBe($before);
})->with('登場人物の入力を送る操作')->with('登場人物の入力のエラー');
