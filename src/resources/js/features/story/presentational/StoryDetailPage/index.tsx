import { Button } from '@/components/ui/button';
import type { StoryNavItem } from '../StoryNav';
import { StoryPageLayout } from '../StoryPageLayout';

type Props = {
    story: App.Data.Story.StoryDetailData;
    storiesHref: string;
    navItems: StoryNavItem[];
    onEditTitle: () => void;
};

export function StoryDetailPage({
    story,
    storiesHref,
    navItems,
    onEditTitle,
}: Props) {
    return (
        <StoryPageLayout
            backLink={{ href: storiesHref, label: '作品一覧に戻る' }}
            navItems={navItems}
        >
            <header className="flex flex-col gap-2">
                <div className="flex flex-col items-start gap-2 sm:flex-row sm:justify-between sm:gap-4">
                    <h1 className="min-w-0 text-xl font-medium wrap-anywhere">
                        {story.title}
                    </h1>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-haspopup="dialog"
                        className="shrink-0"
                        onClick={onEditTitle}
                    >
                        タイトルを編集
                    </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                    最終更新: {story.updatedAt}
                </p>
            </header>
        </StoryPageLayout>
    );
}
