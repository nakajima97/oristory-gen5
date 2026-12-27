import type { StoryNavItem } from '@/features/story/presentational/StoryNav';
import { show } from '@/routes/stories';
import { show as showEra } from '@/routes/stories/era';
import { show as showTheme } from '@/routes/stories/theme';

type StoryPage = 'detail' | 'theme' | 'era';

export function storyNavItems(
    storyPublicId: string,
    currentPage: StoryPage,
): StoryNavItem[] {
    return [
        {
            label: '作品詳細',
            href: show.url(storyPublicId),
            current: currentPage === 'detail',
        },
        {
            label: 'テーマ',
            href: showTheme.url(storyPublicId),
            current: currentPage === 'theme',
        },
        {
            label: '時代背景',
            href: showEra.url(storyPublicId),
            current: currentPage === 'era',
        },
    ];
}
