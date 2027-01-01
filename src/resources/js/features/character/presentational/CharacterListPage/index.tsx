import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    StoryNav,
    type StoryNavItem,
} from '@/features/story/presentational/StoryNav';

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
        <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col gap-6 p-6 md:p-10">
            <Link
                href={storiesHref}
                className="inline-flex items-center gap-1 self-start rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
                <ArrowLeft aria-hidden className="size-4" />
                作品一覧に戻る
            </Link>
            <main className="grid grid-cols-1 gap-6 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-x-10 md:gap-y-2">
                <p className="text-sm wrap-anywhere text-muted-foreground md:col-start-2">
                    {storyTitle}
                </p>
                <div className="md:col-start-1 md:row-span-2 md:row-start-1">
                    <StoryNav items={navItems} />
                </div>
                <div className="flex flex-col gap-6 md:col-start-2">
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
                                    {character.ageAndAppearanceExcerpt !==
                                        null && (
                                        <p className="line-clamp-2 text-sm wrap-anywhere text-muted-foreground">
                                            {character.ageAndAppearanceExcerpt}
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </main>
        </div>
    );
}
