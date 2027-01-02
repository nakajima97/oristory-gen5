import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import type { StoryNavItem } from '@/features/story/presentational/StoryNav';
import { StoryPageLayout } from '@/features/story/presentational/StoryPageLayout';

type Props = {
    storyTitle: string;
    storiesHref: string;
    navItems: StoryNavItem[];
    characters: App.Data.Character.CharacterListItemData[];
    characterHref: (publicId: string) => string;
    createHref: string;
};

export function CharacterListPage({
    storyTitle,
    storiesHref,
    navItems,
    characters,
    characterHref,
    createHref,
}: Props) {
    return (
        <StoryPageLayout
            backLink={{ href: storiesHref, label: '作品一覧に戻る' }}
            navItems={navItems}
            storyTitle={storyTitle}
        >
            <div className="flex items-center justify-between gap-4">
                <h1 className="text-xl font-medium">登場人物</h1>
                <Button asChild>
                    <Link href={createHref}>登場人物を追加</Link>
                </Button>
            </div>
            {characters.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    まだ登場人物がいません
                </p>
            ) : (
                <ul
                    aria-label="登場人物"
                    className="divide-y overflow-hidden rounded-xl border bg-card"
                >
                    {characters.map((character) => (
                        <li
                            key={character.publicId}
                            className="relative flex flex-col gap-1 px-4 py-3 hover:bg-accent/50"
                        >
                            <Link
                                href={characterHref(character.publicId)}
                                className="font-medium wrap-anywhere outline-none after:absolute after:inset-0 focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
                            >
                                {character.name}
                            </Link>
                            {character.ageAndAppearanceExcerpt !== null && (
                                <p className="line-clamp-2 text-sm wrap-anywhere text-muted-foreground">
                                    {character.ageAndAppearanceExcerpt}
                                </p>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </StoryPageLayout>
    );
}
