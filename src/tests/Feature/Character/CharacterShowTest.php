<?php

use Database\Factories\CharacterFactory;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\Character\CharacterScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('Character/Show が描画され、character は publicId と 10 項目だけ、story は publicId・title だけを持つ', function (array $fields) {
    $scenario = CharacterScenario::create();
    $publicId = CharacterFactory::new()->create([
        'story_id' => $scenario->story->id,
        ...CharacterScenario::toColumns($fields),
    ])->public_id;

    $this->actingAs($scenario->userA);
    $response = CharacterScenario::send($this, 'show', character: $publicId);

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Character/Show')
        ->has('story', fn (Assert $props) => $props
            ->where('publicId', CharacterScenario::STORY_ID)
            ->where('title', '星降る街の記録')
        )
        ->has('character', fn (Assert $props) => $props
            ->where('publicId', $publicId)
            ->whereAll($fields)
        )
    );
})->with([
    '10 項目すべてがある' => [CharacterScenario::payload()],
    '9 項目が改行のある 10,000 文字' => [[
        'name' => '水瀬 澪',
        ...CharacterScenario::textFields("一行目\n\n".str_repeat('あ', 9995)),
    ]],
    '名前だけ' => [['name' => '灯台守', ...CharacterScenario::textFields(null)]],
]);
