type EraShowProps = App.Data.Era.EraShowPageData;

export function makeEraShowProps(
    era: Partial<EraShowProps['era']> = {},
): EraShowProps {
    return {
        story: { publicId: 'q7RkZ2mWc9TbX4LpVn8Ys', title: '星降る街の記録' },
        era: {
            description:
                '星が降った夜から三十年。\n\n電気は夜の二時間だけ通る。',
            ...era,
        },
    };
}

export function makeEmptyEraShowProps(): EraShowProps {
    return makeEraShowProps({ description: null });
}
