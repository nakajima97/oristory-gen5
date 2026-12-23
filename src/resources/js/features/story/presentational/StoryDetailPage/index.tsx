import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StoryNav, type StoryNavItem } from '../StoryNav';

type Props = {
    story: App.Data.Story.StoryDetailData;
    storiesHref: string;
    navItems: StoryNavItem[];
};

export function StoryDetailPage({ story, storiesHref, navItems }: Props) {
    const hasNav = navItems.length > 0;

    return (
        <div
            className={cn(
                'mx-auto flex min-h-svh w-full flex-col gap-6 p-6 md:p-10',
                hasNav ? 'max-w-5xl' : 'max-w-3xl',
            )}
        >
            <Link
                href={storiesHref}
                className="inline-flex items-center gap-1 self-start rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
                <ArrowLeft aria-hidden className="size-4" />
                作品一覧に戻る
            </Link>
            <main
                className={cn(
                    'grid grid-cols-1 gap-6',
                    hasNav && 'md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10',
                )}
            >
                <header
                    className={cn(
                        'flex flex-col gap-2',
                        hasNav && 'md:col-start-2 md:row-start-1',
                    )}
                >
                    <h1 className="text-xl font-medium wrap-anywhere">
                        {story.title}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        最終更新: {story.updatedAt}
                    </p>
                </header>
                {hasNav && (
                    <div className="md:col-start-1 md:row-start-1">
                        <StoryNav items={navItems} />
                    </div>
                )}
            </main>
        </div>
    );
}
