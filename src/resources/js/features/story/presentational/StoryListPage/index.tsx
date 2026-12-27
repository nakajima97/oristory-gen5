import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

type Props = {
    stories: App.Data.Story.StoryListItemData[];
    storyHref: (publicId: string) => string;
    onCreate: () => void;
    onLogout: () => void;
};

export function StoryListPage({
    stories,
    storyHref,
    onCreate,
    onLogout,
}: Props) {
    return (
        <div className="mx-auto flex min-h-svh w-full max-w-3xl flex-col gap-6 p-6 md:p-10">
            <header className="flex items-center justify-between gap-4">
                <h1 className="text-xl font-medium">作品一覧</h1>
                <div className="flex items-center gap-2">
                    <Button type="button" onClick={onCreate}>
                        新しい作品
                    </Button>
                    <Button type="button" variant="outline" onClick={onLogout}>
                        ログアウト
                    </Button>
                </div>
            </header>
            <main>
                {stories.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        作品がありません
                    </p>
                ) : (
                    <ul
                        aria-label="作品"
                        className="divide-y overflow-hidden rounded-xl border bg-card"
                    >
                        {stories.map((story) => (
                            <li key={story.publicId}>
                                <Link
                                    href={storyHref(story.publicId)}
                                    className="flex flex-col gap-1 px-4 py-3 outline-none hover:bg-accent/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset sm:flex-row sm:items-center sm:justify-between sm:gap-4"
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
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </main>
        </div>
    );
}
