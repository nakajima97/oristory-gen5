type CharacterIndexProps = App.Data.Character.CharacterIndexPageData;
type CharacterCreateProps = App.Data.Character.CharacterCreatePageData;
type CharacterShowProps = App.Data.Character.CharacterShowPageData;
type Character = CharacterShowProps['character'];

const story = { publicId: 'q7RkZ2mWc9TbX4LpVn8Ys', title: '星降る街の記録' };

export const charactersPath = `/stories/${story.publicId}/characters`;

export function makeCharacterIndexProps(): CharacterIndexProps {
    return {
        story,
        characters: [
            {
                publicId: 'C8vKp3TzRw6YnJ1bQx5Lg',
                name: '水瀬 澪',
                ageAndAppearanceExcerpt: '17歳。肩で切りそろえた黒髪。',
            },
            {
                publicId: 'n2HsDf7XeM9oUa4KiVt0B',
                name: '灯台守',
                ageAndAppearanceExcerpt: null,
            },
        ],
    };
}

export function makeEmptyCharacterIndexProps(): CharacterIndexProps {
    return { story, characters: [] };
}

export function makeCharacterCreateProps(): CharacterCreateProps {
    return { story };
}

export function makeCharacterShowProps(
    character: Partial<Character> = {},
): CharacterShowProps {
    return {
        story,
        character: {
            publicId: 'C8vKp3TzRw6YnJ1bQx5Lg',
            name: '水瀬 澪',
            ageAndAppearance: '17歳。肩で切りそろえた黒髪。',
            personality: '物静かで観察好き。',
            goal: '星が降った夜のことを書き残す。',
            motivation: '姉の記録が途中で途切れているから。',
            flaw: '人に頼れない。',
            secret: '姉の記録の最後の一枚を破り捨てている。',
            backstory: '湖に沈んだ町の生まれ。\n\n十歳の夜に姉とはぐれた。',
            speechStyle: '短く言い切る。',
            memo: '姉の話題を自分から避ける。',
            ...character,
        },
    };
}

export function makeNameOnlyCharacterShowProps(): CharacterShowProps {
    return makeCharacterShowProps({
        name: '灯台守',
        ageAndAppearance: null,
        personality: null,
        goal: null,
        motivation: null,
        flaw: null,
        secret: null,
        backstory: null,
        speechStyle: null,
        memo: null,
    });
}
