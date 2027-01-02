<?php

use Tests\Feature\RelationshipMap\RelationshipMapScenario as Scenario;

beforeEach(function () {
    $this->withoutVite();
});

dataset('相関図の操作', [
    '相関図を見る' => ['show'],
    '登場・退場を記録する' => ['store'],
    '記録を消す' => ['destroy'],
]);

test('未ログインならログイン画面へリダイレクトされ、何も変わらない', function (string $action, string $story) {
    Scenario::create();
    $before = Scenario::snapshot();

    Scenario::send($this, $action, $story)->assertRedirect('/login');

    expect(Scenario::snapshot())->toBe($before);
})->with('相関図の操作')->with([
    '作品がある' => [Scenario::STORY_ID],
    '作品がない' => [Scenario::UNKNOWN_ID],
]);

// ルートが無くても 404 になるので、404 を確かめるテストでは、正しい値なら成功することも確かめる
test('{story} が作品の公開 ID と一致しなければ 404 になり、何も変わらない', function (string $action, string $case) {
    $scenario = Scenario::create();
    $before = Scenario::snapshot();
    $this->actingAs($scenario->userA);

    Scenario::send($this, $action, Scenario::wrongValue($case, 'stories', Scenario::STORY_ID))->assertNotFound();

    expect(Scenario::snapshot())->toBe($before);

    $valid = Scenario::send($this, $action);
    $action === 'show' ? $valid->assertOk() : $valid->assertRedirect();
})->with('相関図の操作')->with([
    '主キーの数字',
    '存在しない公開 ID',
    '英字の大文字・小文字を入れ替えた値',
    '20 文字',
    '22 文字',
    '末尾に半角スペース',
    '日本語だけ',
    '日本語を含む 21 文字',
]);

test('他人の作品なら 404 になり、何も変わらない', function (string $action) {
    $scenario = Scenario::create();
    $before = Scenario::snapshot();

    $this->actingAs($scenario->userA);
    Scenario::send($this, $action, Scenario::STORY_ID_OF_B)->assertNotFound();

    expect(Scenario::snapshot())->toBe($before);

    $this->actingAs($scenario->userB);
    $valid = Scenario::send($this, $action, Scenario::STORY_ID_OF_B);
    $action === 'show' ? $valid->assertOk() : $valid->assertRedirect();
})->with('相関図の操作');

test('position がその作品の位置を指していなければ 404 になり、何も変わらない', function (string $action, string $table, string $publicId, string $case) {
    $scenario = Scenario::create();
    $before = Scenario::snapshot();
    $send = fn (string $position) => $action === 'show'
        ? $this->get(Scenario::mapPath($position))
        : Scenario::store($this, Scenario::payload($position));
    $this->actingAs($scenario->userA);

    $send(Scenario::wrongValue($case, $table, $publicId))->assertNotFound();

    expect(Scenario::snapshot())->toBe($before);

    $valid = $send($publicId);
    $action === 'show' ? $valid->assertOk() : $valid->assertRedirect(Scenario::mapPath($publicId));
})->with([
    '相関図を見る' => ['show'],
    '登場・退場を記録する' => ['store'],
])->with([
    'ライン' => ['lines', Scenario::DEPARTURE],
    'シークエンス' => ['sequences', Scenario::DECISION],
    'シーン' => ['scenes', Scenario::RUMOR],
])->with([
    '主キーの数字',
    '存在しない公開 ID',
    '英字の大文字・小文字を入れ替えた値',
    '20 文字',
    '22 文字',
    '日本語だけ',
    '日本語を含む 21 文字',
]);

test('position が他人の作品か自分の別の作品の単位なら 404 になり、何も変わらない', function (string $action, string $position) {
    $scenario = Scenario::create();
    $before = Scenario::snapshot();
    $this->actingAs($scenario->userA);

    $response = $action === 'show'
        ? $this->get(Scenario::mapPath($position))
        : Scenario::store($this, Scenario::payload($position));
    $response->assertNotFound();

    expect(Scenario::snapshot())->toBe($before);

    $valid = Scenario::send($this, $action);
    $action === 'show' ? $valid->assertOk() : $valid->assertRedirect();
})->with([
    '相関図を見る' => ['show'],
    '登場・退場を記録する' => ['store'],
])->with([
    '他人の作品のライン' => [Scenario::LINE_ID_OF_B],
    '他人の作品のシークエンス' => [Scenario::SEQUENCE_ID_OF_B],
    '他人の作品のシーン' => [Scenario::SCENE_ID_OF_B],
    '自分の別の作品のライン' => [Scenario::OTHER_STORY_LINE_ID],
    '自分の別の作品のシークエンス' => [Scenario::OTHER_STORY_SEQUENCE_ID],
    '自分の別の作品のシーン' => [Scenario::OTHER_STORY_SCENE_ID],
]);

test('characters に 1 人でも、その作品の人物でない値があれば 404 になり、ほかの人の分も記録されない', function (string $case, string $type) {
    $scenario = Scenario::create();
    $before = Scenario::snapshot();
    $wrong = Scenario::wrongValue($case, 'characters', Scenario::OGRE);
    $this->actingAs($scenario->userA);

    foreach ([[$wrong], [Scenario::DOG, $wrong], [$wrong, Scenario::DOG]] as $characters) {
        Scenario::store($this, Scenario::payload(type: $type, characters: $characters))->assertNotFound();

        expect(Scenario::snapshot())->toBe($before);
    }

    Scenario::store($this, Scenario::payload(type: $type, characters: [Scenario::DOG, Scenario::OGRE]))
        ->assertRedirect(Scenario::mapPath(Scenario::DECISION));
})->with([
    '主キーの数字' => ['主キーの数字'],
    '存在しない公開 ID' => ['存在しない公開 ID'],
    '英字の大文字・小文字を入れ替えた値' => ['英字の大文字・小文字を入れ替えた値'],
    '20 文字' => ['20 文字'],
    '22 文字' => ['22 文字'],
    '日本語だけ' => ['日本語だけ'],
    '日本語を含む 21 文字' => ['日本語を含む 21 文字'],
    '他人の作品の人物' => [Scenario::CHARACTER_ID_OF_B],
    '自分の別の作品の人物' => [Scenario::OTHER_STORY_CHARACTER_ID],
])->with([
    '登場' => ['entrance'],
    '退場' => ['exit'],
]);

test('{presenceChange} がその作品の記録の公開 ID と一致しなければ 404 になり、何も変わらない', function (string $case) {
    $scenario = Scenario::create();
    $before = Scenario::snapshot();
    $this->actingAs($scenario->userA);

    Scenario::destroy($this, Scenario::wrongValue($case, 'presence_changes', Scenario::OGRE_ENTERS_BATTLE))->assertNotFound();

    expect(Scenario::snapshot())->toBe($before);

    Scenario::destroy($this)->assertRedirect(Scenario::mapPath(Scenario::BATTLE));
})->with([
    '主キーの数字' => ['主キーの数字'],
    '存在しない公開 ID' => ['存在しない公開 ID'],
    '英字の大文字・小文字を入れ替えた値' => ['英字の大文字・小文字を入れ替えた値'],
    '20 文字' => ['20 文字'],
    '22 文字' => ['22 文字'],
    '末尾に半角スペース' => ['末尾に半角スペース'],
    '日本語だけ' => ['日本語だけ'],
    '日本語を含む 21 文字' => ['日本語を含む 21 文字'],
    '他人の作品の記録' => [Scenario::CHANGE_ID_OF_B],
    '自分の別の作品の記録' => [Scenario::OTHER_STORY_CHANGE_ID],
]);

test('ルート名が、合意した URL を指す', function (string $name, array $parameters, string $path) {
    expect(route($name, $parameters, absolute: false))->toBe($path);
})->with([
    '相関図を見る' => ['stories.relationship-map.show', ['story' => 's1'], '/stories/s1/relationship-map'],
    '登場・退場を記録する' => ['stories.presence-changes.store', ['story' => 's1'], '/stories/s1/presence-changes'],
    '記録を消す' => ['stories.presence-changes.destroy', ['story' => 's1', 'presenceChange' => 'p1'], '/stories/s1/presence-changes/p1'],
]);
