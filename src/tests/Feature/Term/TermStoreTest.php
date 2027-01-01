<?php

use Illuminate\Support\Facades\DB;
use Tests\Feature\Term\TermScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('名前・読み・説明を送ると、その作品の用語が 1 件増え、一覧へリダイレクトされて、トーストが付く', function () {
    $scenario = TermScenario::create();
    $before = TermScenario::termRows();

    $this->actingAs($scenario->userA);
    $response = TermScenario::send($this, 'store', payload: [
        'name' => '時計塔',
        'reading' => 'とけいとう',
        'description' => '止まったままの針。',
    ]);

    $response->assertRedirect(TermScenario::listPath());
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', '用語を追加しました');

    $rows = TermScenario::termRows();
    expect($rows)->toHaveCount(count($before) + 1);
    expect(array_slice($rows, 0, -1))->toBe($before);

    $added = $rows[count($rows) - 1];
    expect($added)->toMatchArray([
        'story_id' => $scenario->story->id,
        'name' => '時計塔',
        'reading' => 'とけいとう',
        'description' => '止まったままの針。',
    ]);
    expect($added['public_id'])->toMatch('/\A[A-Za-z0-9]{21}\z/');
});

test('名前だけでも追加でき、読みと説明は null になる', function () {
    $scenario = TermScenario::create();

    $this->actingAs($scenario->userA);
    TermScenario::send($this, 'store', payload: ['name' => '時計塔', 'reading' => '', 'description' => ''])
        ->assertRedirect(TermScenario::listPath())
        ->assertSessionHasNoErrors();

    $rows = TermScenario::termRows();
    expect($rows[count($rows) - 1])->toMatchArray(['name' => '時計塔', 'reading' => null, 'description' => null]);
});

test('同じ作品に同じ名前の用語を追加でき、公開 ID は別になる', function () {
    $scenario = TermScenario::create();

    $this->actingAs($scenario->userA);
    TermScenario::send($this, 'store', payload: ['name' => '灯守', 'reading' => '', 'description' => ''])
        ->assertRedirect(TermScenario::listPath())
        ->assertSessionHasNoErrors();

    $publicIds = DB::table('terms')
        ->where('story_id', $scenario->story->id)
        ->where('name', '灯守')
        ->pluck('public_id');
    expect($publicIds)->toHaveCount(2);
    expect($publicIds->unique())->toHaveCount(2);
});
