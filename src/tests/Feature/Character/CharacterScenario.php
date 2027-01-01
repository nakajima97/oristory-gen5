<?php

namespace Tests\Feature\Character;

use App\Models\Story;
use App\Models\User;
use Database\Factories\CharacterFactory;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use InvalidArgumentException;
use stdClass;
use Tests\TestCase;

/**
 * 共通の前提のデータ: ユーザー A・B と、それぞれの作品と登場人物。A は作品を 2 つ持ち、どちらにも登場人物がいる
 */
final class CharacterScenario
{
    public const STORY_ID = 'q7RkZ2mWc9TbX4LpVn8Ys';

    public const CHARACTER_ID = 'C8vKp3TzRw6YnJ1bQx5Lg';

    public const OTHER_STORY_CHARACTER_ID = 'n2HsDf7XeM9oUa4KiVt0B';

    public const STORY_ID_OF_B = 'B3hNfJ6sUe1GdKw5QaMx0';

    public const CHARACTER_ID_OF_B = 'Z5qGm1WjPy8RtE3uLc6Sh';

    /** 送る項目 => 保存する列 */
    public const COLUMNS = [
        'name' => 'name',
        'ageAndAppearance' => 'age_and_appearance',
        'personality' => 'personality',
        'goal' => 'goal',
        'motivation' => 'motivation',
        'flaw' => 'flaw',
        'secret' => 'secret',
        'backstory' => 'backstory',
        'speechStyle' => 'speech_style',
        'memo' => 'memo',
    ];

    /** 名前以外の 9 項目 => 画面での項目名 */
    public const TEXT_FIELDS = [
        'ageAndAppearance' => '年齢・外見',
        'personality' => '性格',
        'goal' => '目的',
        'motivation' => '動機',
        'flaw' => '欠点・弱点',
        'secret' => '秘密',
        'backstory' => '背景・過去',
        'speechStyle' => '口調',
        'memo' => '自由メモ',
    ];

    private function __construct(
        public readonly User $userA,
        public readonly User $userB,
        public readonly Story $story,
    ) {}

    public static function create(): self
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $story = self::storyUpdatedYesterday($userA, '星降る街の記録', self::STORY_ID);
        $otherStory = self::storyUpdatedYesterday($userA, '海辺の図書館', 't9PzCv4RyL7oHi2EgFb8D');
        $storyOfB = self::storyUpdatedYesterday($userB, 'Bの作品', self::STORY_ID_OF_B);

        foreach ([
            [$story, self::CHARACTER_ID, '前の'],
            [$otherStory, self::OTHER_STORY_CHARACTER_ID, '別の作品の'],
            [$storyOfB, self::CHARACTER_ID_OF_B, 'Bの'],
        ] as [$owner, $publicId, $prefix]) {
            CharacterFactory::new()->create([
                'story_id' => $owner->id,
                'public_id' => $publicId,
                ...self::toColumns(self::payload($prefix)),
            ]);
        }

        return new self($userA, $userB, $story);
    }

    private static function storyUpdatedYesterday(User $owner, string $title, string $publicId): Story
    {
        return StoryFactory::new()->create([
            'user_id' => $owner->id,
            'title' => $title,
            'public_id' => $publicId,
            'updated_at' => Carbon::now()->subDay(),
        ]);
    }

    /**
     * 列の取り違えが分かるように、項目ごとに違う値を入れる。create() が $story に作る登場人物の値は payload('前の')
     *
     * @return array<string, string>
     */
    public static function payload(string $prefix = '新しい'): array
    {
        return [
            'name' => "{$prefix}名前",
            ...array_map(fn (string $label): string => "{$prefix}{$label}", self::TEXT_FIELDS),
        ];
    }

    /**
     * 9 項目すべてに同じ値を入れる
     *
     * @return array<string, string|null>
     */
    public static function textFields(?string $value): array
    {
        return array_fill_keys(array_keys(self::TEXT_FIELDS), $value);
    }

    /**
     * @param  array<string, string|null>  $fields
     * @return array<string, string|null>
     */
    public static function toColumns(array $fields): array
    {
        $columns = [];

        foreach ($fields as $field => $value) {
            $columns[self::COLUMNS[$field]] = $value;
        }

        return $columns;
    }

    public static function listPath(string $story = self::STORY_ID): string
    {
        return '/stories/'.rawurlencode($story).'/characters';
    }

    public static function characterPath(
        string $character = self::CHARACTER_ID,
        string $story = self::STORY_ID,
    ): string {
        return self::listPath($story).'/'.rawurlencode($character);
    }

    /** 入力を送る画面の URL。入力がエラーになると、ここへ戻る */
    public static function formPath(string $action): string
    {
        return $action === 'store' ? self::listPath().'/create' : self::characterPath();
    }

    /**
     * @param  array<string, mixed>|null  $payload
     */
    public static function send(
        TestCase $test,
        string $action,
        string $story = self::STORY_ID,
        string $character = self::CHARACTER_ID,
        ?array $payload = null,
    ): TestResponse {
        $payload ??= self::payload();
        $list = self::listPath($story);
        $item = self::characterPath($character, $story);
        $test->from(self::formPath($action));

        return match ($action) {
            'index' => $test->get($list),
            'create' => $test->get("{$list}/create"),
            'store' => $test->post($list, $payload),
            'show' => $test->get($item),
            'update' => $test->put($item, $payload),
            default => throw new InvalidArgumentException($action),
        };
    }

    public static function assertSucceeded(
        TestResponse $response,
        string $action,
        string $story = self::STORY_ID,
        string $character = self::CHARACTER_ID,
    ): void {
        if (in_array($action, ['index', 'create', 'show'], true)) {
            $response->assertOk();

            return;
        }

        $response->assertSessionHasNoErrors();
        $response->assertRedirect(self::characterPath(
            $action === 'store' ? self::lastRow()['public_id'] : $character,
            $story,
        ));
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function characterRows(): array
    {
        return DB::table('characters')
            ->orderBy('id')
            ->get(['id', 'public_id', 'story_id', ...array_values(self::COLUMNS)])
            ->map(fn (stdClass $row): array => (array) $row)
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    public static function lastRow(): array
    {
        $rows = self::characterRows();

        return $rows[count($rows) - 1];
    }

    /**
     * 入力を送った登場人物の行
     *
     * @return array<string, mixed>
     */
    public static function sentRow(string $action): array
    {
        return $action === 'store' ? self::lastRow() : self::characterRows()[0];
    }

    /**
     * @return array{characters: list<array<string, mixed>>, storyUpdatedAt: array<int, string>}
     */
    public static function snapshot(): array
    {
        return [
            'characters' => self::characterRows(),
            'storyUpdatedAt' => DB::table('stories')->orderBy('id')->pluck('updated_at', 'id')->all(),
        ];
    }
}
