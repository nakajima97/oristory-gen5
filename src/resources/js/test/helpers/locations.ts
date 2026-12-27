type LocationIndexProps = App.Data.Location.LocationIndexPageData;
type LocationCreateProps = App.Data.Location.LocationCreatePageData;
type LocationEditProps = App.Data.Location.LocationEditPageData;

const story = { publicId: 'q7RkZ2mWc9TbX4LpVn8Ys', title: '星降る街の記録' };

export function makeLocationIndexProps(): LocationIndexProps {
    return {
        story,
        locations: [
            {
                publicId: 'H4kTz8NqYb2WvJ6cRx1Pd',
                name: '湖畔の記録所',
                descriptionExcerpt:
                    '湖に沈んだ町の縁に建つ石造りの建物。\n\n一階は閲覧室。',
            },
            {
                publicId: 'm3GsLf9XeU7oDa5KiVh0C',
                name: '灯台',
                descriptionExcerpt: null,
            },
        ],
    };
}

export function makeEmptyLocationIndexProps(): LocationIndexProps {
    return { story, locations: [] };
}

export function makeLocationCreateProps(): LocationCreateProps {
    return { story };
}

export function makeLocationEditProps(
    location: Partial<LocationEditProps['location']> = {},
): LocationEditProps {
    return {
        story,
        location: {
            publicId: 'H4kTz8NqYb2WvJ6cRx1Pd',
            name: '湖畔の記録所',
            description:
                '湖に沈んだ町の縁に建つ石造りの建物。\n\n一階は閲覧室。',
            ...location,
        },
    };
}
