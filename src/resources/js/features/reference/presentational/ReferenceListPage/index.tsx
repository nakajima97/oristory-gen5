import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { StoryNavItem } from '@/features/story/presentational/StoryNav';
import { StoryPageLayout } from '@/features/story/presentational/StoryPageLayout';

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
        <StoryPageLayout
            backLink={{ href: storiesHref, label: '作品一覧に戻る' }}
            navItems={navItems}
            storyTitle={storyTitle}
        >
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
                                    onClick={() => onSelect(reference.publicId)}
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
                                    {reference.sourceParts.map((part, index) =>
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
        </StoryPageLayout>
    );
}
