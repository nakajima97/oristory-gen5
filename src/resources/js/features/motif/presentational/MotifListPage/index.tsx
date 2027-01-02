import { Button } from '@/components/ui/button';
import type { StoryNavItem } from '@/features/story/presentational/StoryNav';
import { StoryPageLayout } from '@/features/story/presentational/StoryPageLayout';

type Props = {
    storyTitle: string;
    storiesHref: string;
    navItems: StoryNavItem[];
    motifs: Pick<App.Data.Motif.MotifData, 'publicId' | 'name'>[];
    onAdd: () => void;
    onSelect: (publicId: string) => void;
};

export function MotifListPage({
    storyTitle,
    storiesHref,
    navItems,
    motifs,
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
                <h1 className="text-xl font-medium">モチーフ</h1>
                <Button type="button" onClick={onAdd}>
                    モチーフを追加
                </Button>
            </div>
            {motifs.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    まだモチーフがありません
                </p>
            ) : (
                <ul
                    aria-label="モチーフ"
                    className="divide-y overflow-hidden rounded-xl border bg-card"
                >
                    {motifs.map((motif) => (
                        <li key={motif.publicId}>
                            <button
                                type="button"
                                aria-haspopup="dialog"
                                onClick={() => onSelect(motif.publicId)}
                                className="block w-full cursor-pointer px-4 py-3 text-left font-medium wrap-anywhere outline-none hover:bg-accent/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset"
                            >
                                {motif.name}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </StoryPageLayout>
    );
}
