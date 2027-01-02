<?php

use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\Structure\StructureScenario;

beforeEach(function () {
    $this->withoutVite();
});

dataset('追加する単位', [
    'ライン' => ['line'],
    'シークエンス' => ['sequence'],
    'シーン' => ['scene'],
]);

test('概要と詳細を送ると、単位が 1 件増え、構成へリダイレクトされて、トーストが付く', function (string $unit, string $message) {
    $scenario = StructureScenario::create();
    $before = StructureScenario::snapshot();

    $this->actingAs($scenario->userA);
    $response = StructureScenario::send($this, $unit, payload: ['summary' => '霧の夜', 'detail' => "一行目\n二行目"]);

    $response->assertRedirect(StructureScenario::structurePath());
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', $message);

    $after = StructureScenario::snapshot();
    foreach (StructureScenario::TABLES as $tableUnit => $table) {
        expect($after[$table])->toHaveCount(count($before[$table]) + ($tableUnit === $unit ? 1 : 0));
    }

    $added = StructureScenario::latestRow($unit);
    expect($added)->toMatchArray([
        'story_id' => $scenario->story->id,
        'summary' => '霧の夜',
        'detail' => "一行目\n二行目",
    ]);
    expect($added['public_id'])->toMatch('/\A[A-Za-z0-9]{21}\z/');
})->with([
    'ライン' => ['line', 'ラインを追加しました'],
    'シークエンス' => ['sequence', 'シークエンスを追加しました'],
    'シーン' => ['scene', 'シーンを追加しました'],
]);

test('概要だけでも追加でき、詳細は null になる', function (string $unit) {
    $scenario = StructureScenario::create();
    $before = DB::table(StructureScenario::TABLES[$unit])->count();

    $this->actingAs($scenario->userA);
    StructureScenario::send($this, $unit, payload: ['summary' => '霧の夜', 'detail' => ''])
        ->assertRedirect(StructureScenario::structurePath())
        ->assertSessionHasNoErrors();

    $this->assertDatabaseCount(StructureScenario::TABLES[$unit], $before + 1);
    expect(StructureScenario::latestRow($unit))->toMatchArray(['summary' => '霧の夜', 'detail' => null]);
})->with('追加する単位');

/**
 * @param  array<string, list<array<string, mixed>>>  $tree
 * @param  array<string, mixed>  $added
 * @return array<string, list<array<string, mixed>>>
 */
function structureTreeWithAppended(array $tree, string $unit, ?string $parent, array $added): array
{
    if ($unit === 'line') {
        $tree[StructureScenario::STORY_ID][] = [...$added, 'sequences' => []];

        return $tree;
    }

    foreach ($tree[StructureScenario::STORY_ID] as &$line) {
        if ($unit === 'sequence' && $line['publicId'] === $parent) {
            $line['sequences'][] = [...$added, 'scenes' => []];
        }

        foreach ($line['sequences'] as &$sequence) {
            if ($unit === 'scene' && $sequence['publicId'] === $parent) {
                $sequence['scenes'][] = $added;
            }
        }
    }

    return $tree;
}

test('追加した単位は、URL で指した親の中の最後に並び、ほかの単位の親と順番は変わらない', function (string $unit, ?string $parent) {
    $scenario = StructureScenario::create();
    $expected = StructureScenario::tree();

    $this->actingAs($scenario->userA);

    foreach (['1 つ目', '2 つ目'] as $summary) {
        StructureScenario::send($this, $unit, parent: $parent, payload: ['summary' => $summary, 'detail' => ''])
            ->assertRedirect(StructureScenario::structurePath())
            ->assertSessionHasNoErrors();

        $expected = structureTreeWithAppended($expected, $unit, $parent, [
            'publicId' => StructureScenario::latestRow($unit)['public_id'],
            'summary' => $summary,
            'detail' => null,
        ]);
    }

    expect(StructureScenario::tree())->toBe($expected);
})->with([
    'ライン' => ['line', null],
    'シークエンスのあるラインに、シークエンス' => ['sequence', StructureScenario::LINE_ID],
    'シークエンスの無いラインに、シークエンス' => ['sequence', StructureScenario::EMPTY_LINE_ID],
    'シーンのあるシークエンスに、シーン' => ['scene', StructureScenario::SEQUENCE_ID],
    'シーンの無いシークエンスに、シーン' => ['scene', StructureScenario::EMPTY_SEQUENCE_ID],
]);

test('構成の無い作品にも、ラインを追加できる', function () {
    $scenario = StructureScenario::create();
    $story = StoryFactory::new()->create(['user_id' => $scenario->userA->id]);

    $this->actingAs($scenario->userA);
    StructureScenario::send($this, 'line', story: $story->public_id, payload: ['summary' => '霧の夜', 'detail' => ''])
        ->assertRedirect(StructureScenario::structurePath($story->public_id))
        ->assertSessionHasNoErrors();

    expect(array_column(StructureScenario::tree()[$story->public_id], 'summary'))->toBe(['霧の夜']);
});

test('同じ親に同じ概要の単位を追加でき、公開 ID は別になる', function (string $unit) {
    $scenario = StructureScenario::create();

    $this->actingAs($scenario->userA);
    foreach (range(1, 2) as $_) {
        StructureScenario::send($this, $unit, payload: ['summary' => '霧の夜', 'detail' => ''])
            ->assertRedirect(StructureScenario::structurePath())
            ->assertSessionHasNoErrors();
    }

    $publicIds = DB::table(StructureScenario::TABLES[$unit])->where('summary', '霧の夜')->pluck('public_id');
    expect($publicIds)->toHaveCount(2);
    expect($publicIds->unique())->toHaveCount(2);
})->with('追加する単位');

test('成功すると作品の updated_at がその時刻になり、作品一覧の先頭に出る', function (string $unit) {
    $scenario = StructureScenario::create();
    StoryFactory::new()->create([
        'user_id' => $scenario->userA->id,
        'updated_at' => Carbon::now()->subHour(),
    ]);
    // DB の timestamp は秒までしか持たない
    $before = Carbon::now()->startOfSecond();

    $this->actingAs($scenario->userA);
    StructureScenario::send($this, $unit)
        ->assertRedirect(StructureScenario::structurePath())
        ->assertSessionHasNoErrors();

    $updatedAt = Carbon::parse(DB::table('stories')->where('id', $scenario->story->id)->value('updated_at'), 'UTC');
    expect($updatedAt->betweenIncluded($before, Carbon::now()))->toBeTrue();

    $this->get('/stories')->assertInertia(fn (Assert $page) => $page
        ->component('Story/Index')
        ->has('stories', 3)
        ->where('stories.0.publicId', StructureScenario::STORY_ID)
    );
})->with('追加する単位');
