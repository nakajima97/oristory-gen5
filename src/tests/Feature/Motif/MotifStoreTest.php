<?php

use Illuminate\Support\Facades\DB;
use Tests\Feature\Motif\MotifScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('名前と説明を送ると、その作品のモチーフが 1 件増え、一覧へリダイレクトされて、トーストが付く', function () {
    $scenario = MotifScenario::create();
    $before = MotifScenario::motifRows();

    $this->actingAs($scenario->userA);
    $response = MotifScenario::send($this, 'store', payload: ['name' => '時計塔', 'description' => '止まったままの針。']);

    $response->assertRedirect(MotifScenario::listPath());
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', 'モチーフを追加しました');

    $rows = MotifScenario::motifRows();
    expect($rows)->toHaveCount(count($before) + 1);
    expect(array_slice($rows, 0, -1))->toBe($before);

    $added = $rows[count($rows) - 1];
    expect($added)->toMatchArray([
        'story_id' => $scenario->story->id,
        'name' => '時計塔',
        'description' => '止まったままの針。',
    ]);
    expect($added['public_id'])->toMatch('/\A[A-Za-z0-9]{21}\z/');
});

test('説明が空でも追加でき、null になる', function () {
    $scenario = MotifScenario::create();

    $this->actingAs($scenario->userA);
    MotifScenario::send($this, 'store', payload: ['name' => '時計塔', 'description' => ''])
        ->assertRedirect(MotifScenario::listPath())
        ->assertSessionHasNoErrors();

    expect(DB::table('motifs')->where('name', '時計塔')->pluck('description')->all())->toBe([null]);
});

test('同じ作品に同じ名前のモチーフを追加でき、公開 ID は別になる', function () {
    $scenario = MotifScenario::create();

    $this->actingAs($scenario->userA);
    MotifScenario::send($this, 'store', payload: ['name' => '星屑', 'description' => ''])
        ->assertRedirect(MotifScenario::listPath())
        ->assertSessionHasNoErrors();

    $publicIds = DB::table('motifs')
        ->where('story_id', $scenario->story->id)
        ->where('name', '星屑')
        ->pluck('public_id');
    expect($publicIds)->toHaveCount(2);
    expect($publicIds->unique())->toHaveCount(2);
});
