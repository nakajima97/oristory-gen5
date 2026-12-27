type ThemeShowProps = App.Data.Theme.ThemeShowPageData;

export function makeThemeShowProps(
    theme: Partial<ThemeShowProps['theme']> = {},
): ThemeShowProps {
    return {
        story: { id: 1, title: '星降る街の記録' },
        theme: {
            summary: '語り継ぐことで残る',
            description: '星が降った夜の話。\n\n記録係の話。',
            ...theme,
        },
    };
}

export function makeEmptyThemeShowProps(): ThemeShowProps {
    return makeThemeShowProps({ summary: null, description: null });
}
