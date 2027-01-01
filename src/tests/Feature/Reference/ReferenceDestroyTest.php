<?php

use Database\Factories\ReferenceFactory;
use Tests\Feature\Reference\ReferenceScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('その参考文献の行だけが消え、一覧へリダイレクトされて、トーストが付く', function () {
    $scenario = ReferenceScenario::create();
    ReferenceFactory::new()->create(['story_id' => $scenario->story->id]);
    $expected = array_slice(ReferenceScenario::referenceRows(), 1);

    $this->actingAs($scenario->userA);
    $response = ReferenceScenario::send($this, 'destroy');

    $response->assertRedirect(ReferenceScenario::listPath());
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', '参考文献を削除しました');
    expect(ReferenceScenario::referenceRows())->toBe($expected);
});
