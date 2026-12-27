<?php

use App\Models\User;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

test('未ログインで作品を作ろうとするとログイン画面へリダイレクトされ、作品は作られない', function () {
    $response = $this->post('/stories', ['title' => '星降る街の記録']);

    $response->assertRedirect('/login');
    $this->assertDatabaseCount('stories', 0);
});

test('ログイン済みでタイトルを送ると、自分の作品が作られ、作品一覧へリダイレクトされる', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->from('/stories')
        ->post('/stories', ['title' => '星降る街の記録']);

    $response->assertRedirect('/stories');
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlashMissing('toast');
    $this->assertDatabaseCount('stories', 1);
    $this->assertDatabaseHas('stories', [
        'user_id' => $user->id,
        'title' => '星降る街の記録',
    ]);
});

test('タイトルの前後の空白（半角・全角スペース・タブ・改行）は削って保存される', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->from('/stories')
        ->post('/stories', ['title' => "　 海辺の図書館 \t\n"]);

    $response->assertRedirect('/stories');
    $response->assertSessionHasNoErrors();
    expect(DB::table('stories')->pluck('title')->all())->toBe(['海辺の図書館']);
});

test('タイトルが空なら「タイトルを入力してください」になり、作品は作られない', function (array $payload) {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->from('/stories')
        ->post('/stories', $payload);

    $response->assertRedirect('/stories');
    $response->assertSessionHasErrors(['title' => 'タイトルを入力してください']);
    $this->assertDatabaseCount('stories', 0);
})->with([
    '送らない' => [[]],
    '空文字' => [['title' => '']],
    '半角スペースだけ' => [['title' => '   ']],
    '全角スペースだけ' => [['title' => '　　']],
]);

test('100 文字（全角）ちょうどのタイトルは作れる', function () {
    $user = User::factory()->create();
    $title = str_repeat('あ', 100);

    $response = $this->actingAs($user)
        ->from('/stories')
        ->post('/stories', ['title' => $title]);

    $response->assertRedirect('/stories');
    $response->assertSessionHasNoErrors();
    $this->assertDatabaseHas('stories', ['user_id' => $user->id, 'title' => $title]);
});

test('101 文字のタイトルは「タイトルは100文字以内で入力してください」になり、作品は作られない', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->from('/stories')
        ->post('/stories', ['title' => str_repeat('あ', 101)]);

    $response->assertRedirect('/stories');
    $response->assertSessionHasErrors(['title' => 'タイトルは100文字以内で入力してください']);
    $this->assertDatabaseCount('stories', 0);
});

test('前後の空白を含めて 101 文字以上でも、削った後が 100 文字以内なら、削った値で作られる', function () {
    $user = User::factory()->create();
    $title = str_repeat('あ', 100);

    $response = $this->actingAs($user)
        ->from('/stories')
        ->post('/stories', ['title' => "　　 {$title} \t"]);

    $response->assertRedirect('/stories');
    $response->assertSessionHasNoErrors();
    expect(DB::table('stories')->pluck('title')->all())->toBe([$title]);
});

test('自分の作品に同じタイトルがあっても作れる', function () {
    $user = User::factory()->create();
    StoryFactory::new()->create(['user_id' => $user->id, 'title' => '星降る街の記録']);

    $response = $this->actingAs($user)
        ->from('/stories')
        ->post('/stories', ['title' => '星降る街の記録']);

    $response->assertRedirect('/stories');
    $response->assertSessionHasNoErrors();
    expect(
        DB::table('stories')
            ->where('user_id', $user->id)
            ->where('title', '星降る街の記録')
            ->count()
    )->toBe(2);
});

test('リクエストの user_id は無視され、ログインユーザーの作品として作られる', function () {
    $user = User::factory()->create();
    $other = User::factory()->create();

    $response = $this->actingAs($user)
        ->from('/stories')
        ->post('/stories', ['title' => '星降る街の記録', 'user_id' => $other->id]);

    $response->assertRedirect('/stories');
    $response->assertSessionHasNoErrors();
    $this->assertDatabaseCount('stories', 1);
    $this->assertDatabaseHas('stories', ['user_id' => $user->id, 'title' => '星降る街の記録']);
    $this->assertDatabaseMissing('stories', ['user_id' => $other->id]);
});

test('作った後に作品一覧を開くと、作った作品が先頭に出る', function () {
    $user = User::factory()->create();
    StoryFactory::new()->create([
        'user_id' => $user->id,
        'title' => '前からある作品',
        'updated_at' => Carbon::now()->subDay(),
    ]);

    $this->actingAs($user)
        ->from('/stories')
        ->post('/stories', ['title' => '星降る街の記録'])
        ->assertRedirect('/stories');

    $response = $this->actingAs($user)->get('/stories');

    $response->assertInertia(fn (Assert $page) => $page
        ->component('Story/Index')
        ->has('stories', 2)
        ->where('stories.0.title', '星降る街の記録')
    );
});

test('作った作品には、半角英数字 21 文字の公開 ID が付く', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->from('/stories')
        ->post('/stories', ['title' => '星降る街の記録']);

    $response->assertRedirect('/stories');
    $this->assertDatabaseCount('stories', 1);
    expect(DB::table('stories')->value('public_id'))->toMatch('/\A[A-Za-z0-9]{21}\z/');
});

test('公開 ID は Str::random(21) が返した値そのもの', function () {
    $user = User::factory()->create();
    // セッション ID なども Str::random で作られるので、21 文字のときだけ決まった値を返す
    Str::createRandomStringsUsing(
        fn (int $length): string => $length === 21 ? 'q7RkZ2mWc9TbX4LpVn8Ys' : str_repeat('x', $length),
    );

    $response = $this->actingAs($user)
        ->from('/stories')
        ->post('/stories', ['title' => '星降る街の記録']);

    $response->assertRedirect('/stories');
    expect(DB::table('stories')->pluck('public_id')->all())->toBe(['q7RkZ2mWc9TbX4LpVn8Ys']);
});

test('同じユーザーが同じタイトルで 2 件作っても、公開 ID は別になる', function () {
    $user = User::factory()->create();

    foreach (range(1, 2) as $_) {
        $this->actingAs($user)
            ->from('/stories')
            ->post('/stories', ['title' => '星降る街の記録'])
            ->assertRedirect('/stories');
    }

    $publicIds = DB::table('stories')->where('title', '星降る街の記録')->pluck('public_id');
    expect($publicIds)->toHaveCount(2);
    expect($publicIds->unique())->toHaveCount(2);
});

test('リクエストの public_id は無視され、サーバーが生成した公開 ID になる', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->from('/stories')
        ->post('/stories', ['title' => '星降る街の記録', 'public_id' => 'B3hNfJ6sUe1GdKw5QaMx0']);

    $response->assertRedirect('/stories');
    $response->assertSessionHasNoErrors();
    $this->assertDatabaseCount('stories', 1);
    expect(DB::table('stories')->value('public_id'))
        ->toMatch('/\A[A-Za-z0-9]{21}\z/')
        ->not->toBe('B3hNfJ6sUe1GdKw5QaMx0');
});
