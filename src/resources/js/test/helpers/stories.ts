type StoryListItem = App.Data.Story.StoryListItemData;

export function makeStoryListItem(
    overrides: Partial<StoryListItem> = {},
): StoryListItem {
    return {
        publicId: 'q7RkZ2mWc9TbX4LpVn8Ys',
        title: '星降る街の記録',
        updatedAt: '2026/12/20 18:05',
        ...overrides,
    };
}

export function makeStoryIndexProps(
    stories: StoryListItem[],
): App.Data.Story.StoryIndexPageData {
    return { stories };
}

export function makeStoryShowProps(
    overrides: Partial<App.Data.Story.StoryDetailData> = {},
): App.Data.Story.StoryShowPageData {
    return {
        story: {
            publicId: 'q7RkZ2mWc9TbX4LpVn8Ys',
            title: '星降る街の記録',
            updatedAt: '2026/12/20 18:05',
            ...overrides,
        },
    };
}
