import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import type { StoryNavItem } from '@/features/story/presentational/StoryNav';
import { StoryPageLayout } from '@/features/story/presentational/StoryPageLayout';

type Props = {
    storyTitle: string;
    storiesHref: string;
    navItems: StoryNavItem[];
    locations: App.Data.Location.LocationListItemData[];
    createHref: string;
    editHref: (publicId: string) => string;
};

export function LocationListPage({
    storyTitle,
    storiesHref,
    navItems,
    locations,
    createHref,
    editHref,
}: Props) {
    return (
        <StoryPageLayout
            backLink={{ href: storiesHref, label: '作品一覧に戻る' }}
            navItems={navItems}
            storyTitle={storyTitle}
        >
            <div className="flex items-center justify-between gap-4">
                <h1 className="text-xl font-medium">舞台</h1>
                <Button asChild>
                    <Link href={createHref}>舞台を登録</Link>
                </Button>
            </div>
            {locations.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    舞台がありません
                </p>
            ) : (
                <ul
                    aria-label="舞台"
                    className="divide-y overflow-hidden rounded-xl border bg-card"
                >
                    {locations.map((location) => (
                        <li
                            key={location.publicId}
                            className="relative flex flex-col gap-1 px-4 py-3 hover:bg-accent/50"
                        >
                            <Link
                                href={editHref(location.publicId)}
                                className="font-medium wrap-anywhere outline-none after:absolute after:inset-0 focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
                            >
                                {location.name}
                            </Link>
                            {location.descriptionExcerpt !== null && (
                                <p className="line-clamp-2 text-sm wrap-anywhere text-muted-foreground">
                                    {location.descriptionExcerpt}
                                </p>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </StoryPageLayout>
    );
}
