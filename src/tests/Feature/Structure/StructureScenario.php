<?php

namespace Tests\Feature\Structure;

use App\Models\Story;
use App\Models\User;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use InvalidArgumentException;
use stdClass;
use Tests\TestCase;

/**
 * 共通の前提のデータ: ユーザー A・B と、それぞれの作品と構成（3 段すべて）。A は作品を 2 つ持ち、どちらにも構成がある
 */
final class StructureScenario
{
    public const STORY_ID = 'q7RkZ2mWc9TbX4LpVn8Ys';

    public const LINE_ID = 'L8vMd3XqTf6RzN1sLb5Yw';

    public const EMPTY_LINE_ID = 'L6RzN1sLb5YwK8vMd3XqT';

    public const SEQUENCE_ID = 'Q2HgPu7JcW9aQx4VoZk0B';

    public const EMPTY_SEQUENCE_ID = 'Q9LoKs2FpN7dTq6Mw4BzY';

    public const SCENE_ID = 'S5nRt1CyEi8DmU6jGf3Lp';

    public const SECOND_SCENE_ID = 'S4BzYh9LoKs2FpN7dTq6M';

    /** シークエンスが 3 つあるライン */
    public const BRANCHED_LINE_ID = 'L4kPw7ZrEh9CuJm2XgVn5';

    /** シーンが 3 つあるシークエンス */
    public const ARCHIVE_SEQUENCE_ID = 'Q5tYm8BvSd3WqLz6HfRc1';

    public const VOYAGE_SEQUENCE_ID = 'Q6uZn9CwTe4XrMa7JgSd2';

    public const KEEPER_SEQUENCE_ID = 'Q8vAp1DxUf5YsNb9KhTe3';

    public const DOOR_SCENE_ID = 'S7gNx2KjPa9VeUb4MwTd6';

    public const DIARY_SCENE_ID = 'S8hQy3LkRb1WfVc5NxUe7';

    public const SECRET_SCENE_ID = 'S2kTz5NnTd3YhXe7QzWg9';

    public const REUNION_SCENE_ID = 'S9jRz4MmSc2XgWd6PyVf8';

    public const FAREWELL_SCENE_ID = 'S3mUa6PpUe4ZiYf8RaXh1';

    public const OTHER_STORY_ID = 't9PzCv4RyL7oHi2EgFb8D';

    public const OTHER_STORY_LINE_ID = 'm4TqWz7KdYc2HvRs9PaXe';

    public const OTHER_STORY_SEQUENCE_ID = 'n6BfJx3UgLk8MoEi1CtVr';

    public const OTHER_STORY_SCENE_ID = 'u7WnYb2QxRf5AhKm3ZsDv';

    public const STORY_ID_OF_B = 'B3hNfJ6sUe1GdKw5QaMx0';

    public const LINE_ID_OF_B = 'p9SdGh5NwQa7ZyFu2KbTj';

    public const SEQUENCE_ID_OF_B = 'r1VcMk8XoLe4DiHn6JgPs';

    public const SCENE_ID_OF_B = 'v3EjLp9TgCo6BuXi8NwHq';

    public const TABLES = ['line' => 'lines', 'sequence' => 'sequences', 'scene' => 'scenes'];

    /** 更新・削除・動かす操作で、特に指定しなければ指す単位 */
    public const TARGET_IDS = ['line' => self::LINE_ID, 'sequence' => self::SEQUENCE_ID, 'scene' => self::SCENE_ID];

    public const INPUT = ['summary' => '新しい概要', 'detail' => '新しい詳細'];

    /** TARGET_IDS の単位を動かすときに、特に指定しなければ送る値 */
    public const MOVE_INPUTS = [
        'line' => ['after' => null],
        'sequence' => ['line' => self::EMPTY_LINE_ID, 'after' => null],
        'scene' => ['sequence' => self::EMPTY_SEQUENCE_ID, 'after' => null],
    ];

    private function __construct(
        public readonly User $userA,
        public readonly User $userB,
        public readonly Story $story,
    ) {}

    /**
     * A の作品「星降る街の記録」の単位は、追加した順と sort_order の順が違い、sort_order は連番でない
     */
    public static function create(): self
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $story = self::storyUpdatedYesterday($userA, '星降る街の記録', self::STORY_ID);
        $otherStory = self::storyUpdatedYesterday($userA, '海辺の図書館', self::OTHER_STORY_ID);
        $storyOfB = self::storyUpdatedYesterday($userB, 'Bの作品', self::STORY_ID_OF_B);

        $lineId = self::insertLine($story->id, self::LINE_ID, '灯台の街に着く', 20);
        self::insertLine($story->id, self::EMPTY_LINE_ID, '灯台に火がともる', 10);
        $sequenceId = self::insertSequence($story->id, $lineId, self::SEQUENCE_ID, '街の入口', 17);
        self::insertSequence($story->id, $lineId, self::EMPTY_SEQUENCE_ID, '見習いの日々', 13);
        self::insertScene($story->id, $sequenceId, self::SCENE_ID, '最終列車を降りる', 19);
        self::insertScene($story->id, $sequenceId, self::SECOND_SCENE_ID, '灯台守と出会う', 14);

        $branchedLineId = self::insertLine($story->id, self::BRANCHED_LINE_ID, '灯台の秘密を知る', 15);
        self::insertSequence($story->id, $branchedLineId, self::VOYAGE_SEQUENCE_ID, '島への船旅', 9);
        $keeperId = self::insertSequence($story->id, $branchedLineId, self::KEEPER_SEQUENCE_ID, '先代の灯守', 11);
        $archiveId = self::insertSequence($story->id, $branchedLineId, self::ARCHIVE_SEQUENCE_ID, '地下の書庫', 4);
        self::insertScene($story->id, $archiveId, self::DIARY_SCENE_ID, '古い灯台日誌', 6);
        self::insertScene($story->id, $archiveId, self::DOOR_SCENE_ID, '鍵のかかった扉', 2);
        self::insertScene($story->id, $archiveId, self::SECRET_SCENE_ID, '日誌に隠された秘密', 12);
        self::insertScene($story->id, $keeperId, self::FAREWELL_SCENE_ID, '先代との別れ', 8);
        self::insertScene($story->id, $keeperId, self::REUNION_SCENE_ID, '先代との再会', 3);

        foreach ([
            [$otherStory, self::OTHER_STORY_LINE_ID, self::OTHER_STORY_SEQUENCE_ID, self::OTHER_STORY_SCENE_ID, '別の作品'],
            [$storyOfB, self::LINE_ID_OF_B, self::SEQUENCE_ID_OF_B, self::SCENE_ID_OF_B, 'B'],
        ] as [$owner, $linePublicId, $sequencePublicId, $scenePublicId, $name]) {
            $ownedLineId = self::insertLine($owner->id, $linePublicId, "{$name}のライン", 1);
            $ownedSequenceId = self::insertSequence($owner->id, $ownedLineId, $sequencePublicId, "{$name}のシークエンス", 1);
            self::insertScene($owner->id, $ownedSequenceId, $scenePublicId, "{$name}のシーン", 1);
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

    public static function insertLine(int $storyId, string $publicId, string $summary, int $sortOrder, ?string $detail = '詳細'): int
    {
        return self::insert('lines', ['story_id' => $storyId], $publicId, $summary, $sortOrder, $detail);
    }

    public static function insertSequence(int $storyId, int $lineId, string $publicId, string $summary, int $sortOrder, ?string $detail = '詳細'): int
    {
        return self::insert('sequences', ['story_id' => $storyId, 'line_id' => $lineId], $publicId, $summary, $sortOrder, $detail);
    }

    public static function insertScene(int $storyId, int $sequenceId, string $publicId, string $summary, int $sortOrder, ?string $detail = '詳細'): int
    {
        return self::insert('scenes', ['story_id' => $storyId, 'sequence_id' => $sequenceId], $publicId, $summary, $sortOrder, $detail);
    }

    /**
     * @param  array<string, int>  $parents
     */
    private static function insert(string $table, array $parents, string $publicId, string $summary, int $sortOrder, ?string $detail): int
    {
        return DB::table($table)->insertGetId([
            ...$parents,
            'public_id' => $publicId,
            'summary' => $summary,
            'detail' => $detail,
            'sort_order' => $sortOrder,
            'created_at' => Carbon::now(),
            'updated_at' => Carbon::now(),
        ]);
    }

    public static function idOf(string $table, string $publicId): int
    {
        return (int) DB::table($table)->where('public_id', $publicId)->value('id');
    }

    public static function structurePath(string $story = self::STORY_ID): string
    {
        return '/stories/'.rawurlencode($story).'/structure';
    }

    /**
     * @param  string  $action  show か、追加する単位（line・sequence・scene）か、単位に .update・.destroy・.move を付けたもの
     * @param  string|null  $parent  追加で、シークエンスなら {line}、シーンなら {sequence} に入れる値
     * @param  string|null  $target  更新・削除・動かす操作で、{line}・{sequence}・{scene} に入れる値
     * @param  array<string, mixed>|null  $payload
     */
    public static function send(
        TestCase $test,
        string $action,
        string $story = self::STORY_ID,
        ?string $parent = null,
        ?array $payload = null,
        ?string $target = null,
    ): TestResponse {
        $base = '/stories/'.rawurlencode($story);
        $line = rawurlencode($parent ?? self::LINE_ID);
        $sequence = rawurlencode($parent ?? self::SEQUENCE_ID);
        $unit = explode('.', $action)[0];
        $targetUrl = "{$base}/{$unit}s/".rawurlencode($target ?? self::TARGET_IDS[$unit] ?? '');
        $payload ??= str_ends_with($action, '.move') ? self::MOVE_INPUTS[$unit] : self::INPUT;
        $test->from(self::structurePath());

        return match ($action) {
            'show' => $test->get("{$base}/structure"),
            'line' => $test->post("{$base}/lines", $payload),
            'sequence' => $test->post("{$base}/lines/{$line}/sequences", $payload),
            'scene' => $test->post("{$base}/sequences/{$sequence}/scenes", $payload),
            'line.update', 'sequence.update', 'scene.update' => $test->put($targetUrl, $payload),
            'line.destroy', 'sequence.destroy', 'scene.destroy' => $test->delete($targetUrl),
            'line.move', 'sequence.move', 'scene.move' => $test->put("{$targetUrl}/position", $payload),
            default => throw new InvalidArgumentException($action),
        };
    }

    /**
     * @return array<string, mixed>
     */
    public static function latestRow(string $unit): array
    {
        return (array) DB::table(self::TABLES[$unit])->orderByDesc('id')->first();
    }

    /**
     * 追加なら追加された行、更新なら更新された行
     *
     * @return array<string, mixed>
     */
    public static function writtenRow(string $action): array
    {
        $unit = explode('.', $action)[0];

        return $action === $unit
            ? self::latestRow($unit)
            : (array) DB::table(self::TABLES[$unit])->where('public_id', self::TARGET_IDS[$unit])->first();
    }

    /**
     * @return array<string, list<array<string, mixed>>>
     */
    public static function snapshot(): array
    {
        $rows = fn (string $table, array $columns): array => DB::table($table)
            ->orderBy('id')
            ->get($columns)
            ->map(fn (stdClass $row): array => (array) $row)
            ->all();

        return [
            'lines' => $rows('lines', ['*']),
            'sequences' => $rows('sequences', ['*']),
            'scenes' => $rows('scenes', ['*']),
            'stories' => $rows('stories', ['id', 'updated_at']),
        ];
    }

    /**
     * 全作品の構成を、作品の公開 ID ごとに、並び順どおりの入れ子にする。作品ごとの中身は、構成ページの props の lines と同じ形
     *
     * @return array<string, list<array<string, mixed>>>
     */
    public static function tree(): array
    {
        $tree = [];

        foreach (DB::table('stories')->orderBy('id')->get() as $story) {
            $tree[$story->public_id] = self::children('lines', 'story_id', $story->id, 'line_id', fn (stdClass $line): array => [
                'sequences' => self::children('sequences', 'line_id', $line->id, 'sequence_id', fn (stdClass $sequence): array => [
                    'scenes' => self::children('scenes', 'sequence_id', $sequence->id, 'scene_id', fn (): array => []),
                ]),
            ]);
        }

        return $tree;
    }

    /**
     * @param  string  $countColumn  登場・退場と関係の記録から、この段の単位を指す列
     * @param  callable(stdClass): array<string, mixed>  $nested
     * @return list<array<string, mixed>>
     */
    private static function children(string $table, string $parentColumn, int $parentId, string $countColumn, callable $nested): array
    {
        return DB::table($table)
            ->where($parentColumn, $parentId)
            ->orderBy('sort_order')
            // 番号が重なると順番が決まらないので、後から追加したものを前にして、重なりに気づけるようにする
            ->orderByDesc('id')
            ->get()
            ->map(fn (stdClass $row): array => [
                'publicId' => $row->public_id,
                'summary' => $row->summary,
                'detail' => $row->detail,
                'presenceChangeCount' => DB::table('presence_changes')->where($countColumn, $row->id)->count(),
                'relationshipChangeCount' => DB::table('relationship_changes')->where($countColumn, $row->id)->count(),
                ...$nested($row),
            ])
            ->all();
    }
}
