type PageProps = App.Data.RelationshipMap.RelationshipMapShowPageData;

const momotaro = { publicId: 'C9mKx4TpWb7ZrHs2VnQe6', name: '桃太郎' };
const dog = { publicId: 'C7wPz2HvTk9MbEq4GyJa1', name: '犬' };
const monkey = { publicId: 'C5mOnKy7JcW9aQx4VoZk0', name: '猿' };
const grandfather = { publicId: 'C3jYd8LgRf5NuAi1XoSc7', name: 'おじいさん' };
const grandmother = { publicId: 'C5bFn9QsLw2XtPu6KzMi8', name: 'おばあさん' };
const ogre = { publicId: 'C1nUs6DxCm3RhLo8BfKt5', name: '鬼' };

export const presentCharacters = [momotaro, dog];
export const absentCharacters = [grandfather, grandmother, ogre];

export const meetDogScene = {
    publicId: 'S9jRz4MmSc2XgWd6PyVf8',
    summary: '犬と出会う',
    presenceChangeCount: 2,
    relationshipChangeCount: 0,
};

export const companionsSequence = {
    publicId: 'Q2HgPu7JcW9aQx4VoZk0B',
    summary: '仲間',
    presenceChangeCount: 0,
    relationshipChangeCount: 0,
    scenes: [meetDogScene],
};

export const departureLine = {
    publicId: 'L8vMd3XqTf6RzN1sLb5Yw',
    summary: '旅立ち',
    presenceChangeCount: 0,
    relationshipChangeCount: 0,
    sequences: [companionsSequence],
};

const battleLine = {
    publicId: 'L6RzN1sLb5YwK8vMd3XqT',
    summary: '鬼退治',
    presenceChangeCount: 0,
    relationshipChangeCount: 0,
    sequences: [],
};

export const dogEntrance = {
    publicId: 'P7kLz3XcVb8NmAs4DfGh6',
    characterName: dog.name,
    type: 'entrance' as const,
    isEffective: true,
    overriddenBy: null,
};

export const grandfatherExit = {
    publicId: 'P8sXe4DcRf6VtGb3YhNu7',
    characterName: grandfather.name,
    type: 'exit' as const,
    isEffective: false,
    overriddenBy: null,
};

/** シーン「犬と出会う」を選んでいる。登場している人物・していない人物・記録がどれもある */
export function makeRelationshipMapShowProps(
    overrides: Partial<PageProps> = {},
): PageProps {
    return {
        story: { publicId: 'q7RkZ2mWc9TbX4LpVn8Ys', title: '桃太郎' },
        lines: [departureLine, battleLine],
        startPresenceChangeCount: 0,
        startRelationshipChangeCount: 0,
        selected: {
            position: meetDogScene.publicId,
            summary: meetDogScene.summary,
        },
        presentCharacters: [
            { ...momotaro, enteredHere: false },
            { ...dog, enteredHere: true },
        ],
        absentCharacters,
        exitedCharacters: [],
        presenceChanges: [dogEntrance, grandfatherExit],
        relationships: [],
        hiddenRelationshipCount: 0,
        endedRelationships: [],
        relationshipChanges: [],
        ...overrides,
    };
}

/** 登場している 3 人 */
export const relatedCharacters = { momotaro, dog, monkey };

export const trust = {
    sourcePublicId: momotaro.publicId,
    targetPublicId: dog.publicId,
    label: '信頼',
    changedHere: true,
};

export const loyalty = {
    sourcePublicId: dog.publicId,
    targetPublicId: momotaro.publicId,
    label: '忠誠',
    changedHere: false,
};

export const conflict = {
    sourcePublicId: dog.publicId,
    targetPublicId: monkey.publicId,
    label: '反発',
    changedHere: false,
};

export const trustChange = {
    publicId: 'R2zAq7XsWc5DeVf3RbGt9',
    sourceName: momotaro.name,
    targetName: dog.name,
    label: '信頼',
    isEffective: true,
    overriddenBy: null,
    absentCharacterNames: [],
};

export const rivalryEnd = {
    publicId: 'R8mJu4NhBy6GtVf1CrDx5',
    sourceName: monkey.name,
    targetName: dog.name,
    label: null,
    isEffective: true,
    overriddenBy: null,
    absentCharacterNames: [],
};

/** makeRelationshipMapShowProps に、登場している 3 人と、その間の関係・関係の記録を足したもの */
export function makeRelatedMapShowProps(
    overrides: Partial<PageProps> = {},
): PageProps {
    return makeRelationshipMapShowProps({
        presentCharacters: [momotaro, dog, monkey].map((character) => ({
            ...character,
            enteredHere: false,
        })),
        relationships: [trust, loyalty, conflict],
        endedRelationships: [
            {
                sourceName: monkey.name,
                targetName: dog.name,
                label: '対抗心',
            },
        ],
        relationshipChanges: [trustChange, rivalryEnd],
        ...overrides,
    });
}
