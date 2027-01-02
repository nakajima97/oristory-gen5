import type { StoryNavItem } from '@/features/story/presentational/StoryNav';
import { show } from '@/routes/stories';
import { index as charactersIndex } from '@/routes/stories/characters';
import { show as showEra } from '@/routes/stories/era';
import { index as locationsIndex } from '@/routes/stories/locations';
import { index as motifsIndex } from '@/routes/stories/motifs';
import { index as referencesIndex } from '@/routes/stories/references';
import { show as showRelationshipMap } from '@/routes/stories/relationship-map';
import { show as showStructure } from '@/routes/stories/structure';
import { index as termsIndex } from '@/routes/stories/terms';
import { show as showTheme } from '@/routes/stories/theme';

type StoryPage =
    | 'detail'
    | 'theme'
    | 'motifs'
    | 'era'
    | 'locations'
    | 'characters'
    | 'terms'
    | 'references'
    | 'structure'
    | 'relationshipMap';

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
            label: 'モチーフ',
            href: motifsIndex.url(storyPublicId),
            current: currentPage === 'motifs',
        },
        {
            label: '時代背景',
            href: showEra.url(storyPublicId),
            current: currentPage === 'era',
        },
        {
            label: '舞台',
            href: locationsIndex.url(storyPublicId),
            current: currentPage === 'locations',
        },
        {
            label: '登場人物',
            href: charactersIndex.url(storyPublicId),
            current: currentPage === 'characters',
        },
        {
            label: '用語集',
            href: termsIndex.url(storyPublicId),
            current: currentPage === 'terms',
        },
        {
            label: '参考文献',
            href: referencesIndex.url(storyPublicId),
            current: currentPage === 'references',
        },
        {
            label: '構成',
            href: showStructure.url(storyPublicId),
            current: currentPage === 'structure',
        },
        {
            label: '相関図',
            href: showRelationshipMap.url(storyPublicId),
            current: currentPage === 'relationshipMap',
        },
    ];
}
