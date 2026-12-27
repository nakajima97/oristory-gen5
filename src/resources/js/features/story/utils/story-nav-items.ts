import type { StoryNavItem } from '@/features/story/presentational/StoryNav';
import { show } from '@/routes/stories';
import { show as showTheme } from '@/routes/stories/theme';

type StoryPage = 'detail' | 'theme';

export function storyNavItems(
    storyId: number,
    currentPage: StoryPage,
): StoryNavItem[] {
    return [
        {
            label: '作品詳細',
            href: show.url(storyId),
            current: currentPage === 'detail',
        },
        {
            label: 'テーマ',
            href: showTheme.url(storyId),
            current: currentPage === 'theme',
        },
    ];
}
