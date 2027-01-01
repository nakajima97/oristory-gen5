<?php

namespace Tests\Feature\Term;

use App\Models\Story;
use App\Models\User;
use Database\Factories\StoryFactory;
use Database\Factories\TermFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use InvalidArgumentException;
use stdClass;
use Tests\TestCase;

/**
 * 共通の前提のデータ: ユーザー A・B と、それぞれの作品と用語。A は作品を 2 つ持ち、どちらにも用語がある
 */
final class TermScenario
{
    public const STORY_ID = 'q7RkZ2mWc9TbX4LpVn8Ys';

    public const TERM_ID = 'K8vMd3XqTf6RzN1sLb5Yw';

    public const OTHER_STORY_TERM_ID = 'e2HgPu7JcW9aQx4VoZk0B';

    public const STORY_ID_OF_B = 'B3hNfJ6sUe1GdKw5QaMx0';

    public const TERM_ID_OF_B = 'S5nRt1CyEi8DmU6jGf3Lp';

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
            [$story, self::TERM_ID, '灯守', 'ひもり', '街の灯りを見回る人々の組織。'],
            [$otherStory, self::OTHER_STORY_TERM_ID, '北の塔', 'きたのとう', '街でいちばん古い塔。'],
            [$storyOfB, self::TERM_ID_OF_B, '星読盤', 'ほしよみばん', 'Bの説明'],
        ] as [$owner, $publicId, $name, $reading, $description]) {
            TermFactory::new()->create([
                'story_id' => $owner->id,
                'public_id' => $publicId,
                'name' => $name,
                'reading' => $reading,
                'description' => $description,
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

    public static function listPath(string $story = self::STORY_ID): string
    {
        return '/stories/'.rawurlencode($story).'/terms';
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    public static function send(
        TestCase $test,
        string $action,
        string $story = self::STORY_ID,
        string $term = self::TERM_ID,
        array $payload = ['name' => '新しい名前', 'reading' => 'あたらしいよみ', 'description' => '新しい説明'],
    ): TestResponse {
        $list = self::listPath($story);
        $item = $list.'/'.rawurlencode($term);
        $test->from(self::listPath());

        return match ($action) {
            'index' => $test->get($list),
            'store' => $test->post($list, $payload),
            'update' => $test->put($item, $payload),
            'destroy' => $test->delete($item),
            default => throw new InvalidArgumentException($action),
        };
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function termRows(): array
    {
        return DB::table('terms')
            ->orderBy('id')
            ->get(['id', 'public_id', 'story_id', 'name', 'reading', 'description'])
            ->map(fn (stdClass $row): array => (array) $row)
            ->all();
    }

    /**
     * @return array{terms: list<array<string, mixed>>, storyUpdatedAt: array<int, string>}
     */
    public static function snapshot(): array
    {
        return [
            'terms' => self::termRows(),
            'storyUpdatedAt' => DB::table('stories')->orderBy('id')->pluck('updated_at', 'id')->all(),
        ];
    }
}
