import { Button } from '@/components/ui/button';

type Props = {
    stories: App.Data.Story.StoryListItemData[];
    onLogout: () => void;
};

export function StoryListPage({ stories, onLogout }: Props) {
    return (
        <div className="mx-auto flex min-h-svh w-full max-w-3xl flex-col gap-6 p-6 md:p-10">
            <header className="flex items-center justify-between gap-4">
                <h1 className="text-xl font-medium">作品一覧</h1>
                <Button type="button" variant="outline" onClick={onLogout}>
                    ログアウト
                </Button>
            </header>
            <main>
                {stories.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        作品がありません
                    </p>
                ) : (
                    <ul
                        aria-label="作品"
                        className="divide-y rounded-xl border bg-card"
                    >
                        {stories.map((story) => (
                            <li
                                key={story.id}
                                className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                            >
                                <span
                                    className="line-clamp-2 font-medium break-all"
                                    title={story.title}
                                >
                                    {story.title}
                                </span>
                                <span className="shrink-0 text-sm text-muted-foreground">
                                    最終更新: {story.updatedAt}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </main>
        </div>
    );
}
