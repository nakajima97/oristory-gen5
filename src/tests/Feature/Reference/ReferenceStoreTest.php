<?php

use Illuminate\Support\Facades\DB;
use Tests\Feature\Reference\ReferenceScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('タイトル・著者・出典・メモを送ると、その作品の参考文献が 1 件増え、一覧へリダイレクトされて、トーストが付く', function () {
    $scenario = ReferenceScenario::create();
    $before = ReferenceScenario::referenceRows();
    $payload = [
        'title' => '港の灯台、来春に無人化',
        'author' => '北川 守',
        'source' => '港町新聞 1988年11月3日 朝刊',
        'memo' => '無人化の経緯。',
    ];

    $this->actingAs($scenario->userA);
    $response = ReferenceScenario::send($this, 'store', payload: $payload);

    $response->assertRedirect(ReferenceScenario::listPath());
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', '参考文献を追加しました');

    $rows = ReferenceScenario::referenceRows();
    expect($rows)->toHaveCount(count($before) + 1);
    expect(array_slice($rows, 0, -1))->toBe($before);

    $added = $rows[count($rows) - 1];
    expect($added)->toMatchArray(['story_id' => $scenario->story->id, ...$payload]);
    expect($added['public_id'])->toMatch('/\A[A-Za-z0-9]{21}\z/');
});

test('タイトルだけでも追加でき、著者・出典・メモは null になる', function () {
    $scenario = ReferenceScenario::create();
    $before = ReferenceScenario::referenceRows();

    $this->actingAs($scenario->userA);
    ReferenceScenario::send($this, 'store', payload: ['title' => '古い塔の写真集', 'author' => '', 'source' => '', 'memo' => ''])
        ->assertRedirect(ReferenceScenario::listPath())
        ->assertSessionHasNoErrors();

    $rows = ReferenceScenario::referenceRows();
    expect($rows)->toHaveCount(count($before) + 1);
    expect($rows[count($rows) - 1])->toMatchArray([
        'title' => '古い塔の写真集',
        'author' => null,
        'source' => null,
        'memo' => null,
    ]);
});

test('同じ作品に同じタイトル・同じ出典の参考文献を追加でき、公開 ID は別になる', function () {
    $scenario = ReferenceScenario::create();

    $this->actingAs($scenario->userA);
    ReferenceScenario::send($this, 'store', payload: ReferenceScenario::SAVED)
        ->assertRedirect(ReferenceScenario::listPath())
        ->assertSessionHasNoErrors();

    $publicIds = DB::table('references')
        ->where('story_id', $scenario->story->id)
        ->where('title', ReferenceScenario::SAVED['title'])
        ->where('source', ReferenceScenario::SAVED['source'])
        ->pluck('public_id');
    expect($publicIds)->toHaveCount(2);
    expect($publicIds->unique())->toHaveCount(2);
});
