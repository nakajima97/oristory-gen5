import { Link } from '@inertiajs/react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    StoryNav,
    type StoryNavItem,
} from '@/features/story/presentational/StoryNav';

export type SourcePart = {
    text: string;
    /** リンクにする部分だけ URL を入れる */
    href: string | null;
};

export type ReferenceListItem = Pick<
    App.Data.Reference.ReferenceData,
    'publicId' | 'title' | 'author' | 'memo'
> & {
    /** 出典を、URL とそれ以外に分けたもの。未記入なら空の配列 */
    sourceParts: SourcePart[];
};

type Props = {
    storyTitle: string;
    storiesHref: string;
    navItems: StoryNavItem[];
    references: ReferenceListItem[];
    onAdd: () => void;
    onSelect: (publicId: string) => void;
};

export function ReferenceListPage({
    storyTitle,
    storiesHref,
    navItems,
    references,
    onAdd,
    onSelect,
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
                        <h1 className="text-xl font-medium">参考文献</h1>
                        <Button type="button" onClick={onAdd}>
                            参考文献を追加
                        </Button>
                    </div>
                    {references.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            まだ参考文献がありません
                        </p>
                    ) : (
                        <ul
                            aria-label="参考文献"
                            className="divide-y overflow-hidden rounded-xl border bg-card"
                        >
                            {references.map((reference) => (
                                <li
                                    key={reference.publicId}
                                    className="relative flex flex-col gap-1 px-4 py-3 hover:bg-accent/50"
                                >
                                    <div className="flex flex-wrap items-baseline gap-x-3">
                                        <button
                                            type="button"
                                            aria-haspopup="dialog"
                                            onClick={() =>
                                                onSelect(reference.publicId)
                                            }
                                            className="cursor-pointer text-left font-medium wrap-anywhere outline-none after:absolute after:inset-0 focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
                                        >
                                            {reference.title}
                                        </button>
                                        {reference.author !== null && (
                                            <span className="text-sm wrap-anywhere text-muted-foreground">
                                                {reference.author}
                                            </span>
                                        )}
                                    </div>
                                    {reference.sourceParts.length > 0 && (
                                        <p className="text-sm wrap-anywhere whitespace-pre-line">
                                            {reference.sourceParts.map(
                                                (part, index) =>
                                                    part.href === null ? (
                                                        part.text
                                                    ) : (
                                                        <a
                                                            key={index}
                                                            href={part.href}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="relative z-10 inline-flex max-w-full items-center gap-1 rounded-sm align-bottom underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                                        >
                                                            <span className="truncate">
                                                                {part.text}
                                                            </span>
                                                            <ExternalLink
                                                                aria-hidden
                                                                className="size-3.5 shrink-0"
                                                            />
                                                            <span className="sr-only">
                                                                （新しいタブで開く）
                                                            </span>
                                                        </a>
                                                    ),
                                            )}
                                        </p>
                                    )}
                                    {reference.memo !== null && (
                                        <p className="line-clamp-2 text-sm wrap-anywhere text-muted-foreground">
                                            {reference.memo}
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
