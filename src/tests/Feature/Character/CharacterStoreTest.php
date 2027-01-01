<?php

use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\Character\CharacterScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('追加ページは Character/Create が描画され、story は publicId・title だけを持つ', function () {
    $scenario = CharacterScenario::create();

    $this->actingAs($scenario->userA);
    $response = CharacterScenario::send($this, 'create');

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Character/Create')
        ->has('story', fn (Assert $props) => $props
            ->where('publicId', CharacterScenario::STORY_ID)
            ->where('title', '星降る街の記録')
        )
    );
});

test('10 項目を送ると、その作品の登場人物が 1 件増え、追加した登場人物の詳細へリダイレクトされて、トーストが付く', function () {
    $scenario = CharacterScenario::create();
    $before = CharacterScenario::characterRows();

    $this->actingAs($scenario->userA);
    $response = CharacterScenario::send($this, 'store');

    $response->assertRedirect();
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', '登場人物を追加しました');

    $rows = CharacterScenario::characterRows();
    expect($rows)->toHaveCount(count($before) + 1);
    expect(array_slice($rows, 0, -1))->toBe($before);

    $added = CharacterScenario::lastRow();
    expect($added)->toMatchArray([
        'story_id' => $scenario->story->id,
        ...CharacterScenario::toColumns(CharacterScenario::payload()),
    ]);
    expect($added['public_id'])->toMatch('/\A[A-Za-z0-9]{21}\z/');
    $response->assertRedirect(CharacterScenario::characterPath($added['public_id']));
});

test('名前だけでも追加でき、9 項目はすべて null になる', function (array $textFields) {
    $scenario = CharacterScenario::create();

    $this->actingAs($scenario->userA);
    $response = CharacterScenario::send($this, 'store', payload: ['name' => '灯台守', ...$textFields]);

    CharacterScenario::assertSucceeded($response, 'store');
    expect(CharacterScenario::lastRow())->toMatchArray([
        'name' => '灯台守',
        ...CharacterScenario::toColumns(CharacterScenario::textFields(null)),
    ]);
})->with([
    '9 項目を空で送る' => [CharacterScenario::textFields('')],
    '9 項目を送らない' => [[]],
]);

test('同じ作品に同じ名前の登場人物を追加でき、公開 ID は別になる', function () {
    $scenario = CharacterScenario::create();

    $this->actingAs($scenario->userA);
    $response = CharacterScenario::send($this, 'store', payload: CharacterScenario::payload('前の'));

    CharacterScenario::assertSucceeded($response, 'store');
    $publicIds = DB::table('characters')
        ->where('story_id', $scenario->story->id)
        ->where('name', '前の名前')
        ->pluck('public_id');
    expect($publicIds)->toHaveCount(2);
    expect($publicIds->unique())->toHaveCount(2);
});
