import { Button } from '@/components/ui/button';
import type { StoryNavItem } from '@/features/story/presentational/StoryNav';
import { StoryPageLayout } from '@/features/story/presentational/StoryPageLayout';

type Props = {
    storyTitle: string;
    storiesHref: string;
    navItems: StoryNavItem[];
    terms: App.Data.Term.TermData[];
    onAdd: () => void;
    onSelect: (publicId: string) => void;
};

export function TermListPage({
    storyTitle,
    storiesHref,
    navItems,
    terms,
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
                <h1 className="text-xl font-medium">用語集</h1>
                <Button type="button" onClick={onAdd}>
                    用語を追加
                </Button>
            </div>
            {terms.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    まだ用語がありません
                </p>
            ) : (
                <ul
                    aria-label="用語集"
                    className="divide-y overflow-hidden rounded-xl border bg-card"
                >
                    {terms.map((term) => (
                        <li
                            key={term.publicId}
                            className="relative flex flex-col gap-1 px-4 py-3 hover:bg-accent/50"
                        >
                            <div className="flex flex-wrap items-baseline gap-x-3">
                                <button
                                    type="button"
                                    aria-haspopup="dialog"
                                    onClick={() => onSelect(term.publicId)}
                                    className="cursor-pointer text-left font-medium wrap-anywhere outline-none after:absolute after:inset-0 focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
                                >
                                    {term.name}
                                </button>
                                {term.reading !== null && (
                                    <span className="text-sm wrap-anywhere text-muted-foreground">
                                        {term.reading}
                                    </span>
                                )}
                            </div>
                            {term.description !== null && (
                                <p className="line-clamp-2 text-sm wrap-anywhere text-muted-foreground">
                                    {term.description}
                                </p>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </StoryPageLayout>
    );
}
