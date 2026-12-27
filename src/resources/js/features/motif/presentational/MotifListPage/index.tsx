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
                </div>
            </main>
        </div>
    );
}
