import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
    expectFullWidth,
    expectNoPageOverflow,
    expectReadableWidth,
    expectStoryNavPosition,
    expectStoryPageTabOrder,
    readableWidth,
} from '@/test/helpers/story-page-layout';
import { RelationshipMapPage } from '.';

const storyPath = '/stories/q7RkZ2mWc9TbX4LpVn8Ys';

const momotaro = { publicId: 'C1mOmOt7JcW9aQx4VoZk0', name: '桃太郎' };
const grandfather = { publicId: 'C2jIiSa7JcW9aQx4VoZk0', name: 'おじいさん' };
const grandmother = { publicId: 'C3bAaSa7JcW9aQx4VoZk0', name: 'おばあさん' };
const dog = { publicId: 'C4dOgPu7JcW9aQx4VoZk0', name: '犬' };
const monkey = { publicId: 'C5mOnKy7JcW9aQx4VoZk0', name: '猿' };
const pheasant = { publicId: 'C6kIjIu7JcW9aQx4VoZk0', name: '雉' };
const ogre = { publicId: 'C7oNiPu7JcW9aQx4VoZk0', name: '鬼' };

const villager = { publicId: 'C8vIlGr7JcW9aQx4VoZk0', name: '村人' };

const birthId = 'L1bIrTh7JcW9aQx4VoZk0';
const departureId = 'L2dEpAr7JcW9aQx4VoZk0';
const dangoId = 'S3dAnGo7JcW9aQx4VoZk0';
const monkeySceneId = 'S5mOnKy7JcW9aQx4VoZk0';

const lines: App.Data.RelationshipMap.RelationshipMapLineData[] = [
    {
        publicId: birthId,
        summary: '誕生',
        presenceChangeCount: 0,
        relationshipChangeCount: 0,
        sequences: [
            {
                publicId: 'Q1pEaCh7JcW9aQx4VoZk0',
                summary: '桃が流れてくる',
                presenceChangeCount: 0,
                relationshipChangeCount: 0,
                scenes: [
                    {
                        publicId: 'S1rIvEr7JcW9aQx4VoZk0',
                        summary: '川で桃を拾う',
                        presenceChangeCount: 1,
                        relationshipChangeCount: 0,
                    },
                    {
                        publicId: 'S2bAbYy7JcW9aQx4VoZk0',
                        summary: '桃から赤ん坊が生まれる',
                        presenceChangeCount: 2,
                        relationshipChangeCount: 4,
                    },
                ],
            },
            {
                publicId: 'Q2gRoWs7JcW9aQx4VoZk0',
                summary: '桃太郎が育つ',
                presenceChangeCount: 0,
                relationshipChangeCount: 0,
                scenes: [],
            },
        ],
    },
    {
        publicId: departureId,
        summary: '旅立ち',
        presenceChangeCount: 1,
        relationshipChangeCount: 0,
        sequences: [
            {
                publicId: 'Q3dEcId7JcW9aQx4VoZk0',
                summary: '決意する',
                presenceChangeCount: 0,
                relationshipChangeCount: 0,
                scenes: [
                    {
                        publicId: dangoId,
                        summary: 'きびだんごを受け取る',
                        presenceChangeCount: 2,
                        relationshipChangeCount: 0,
                    },
                ],
            },
            {
                publicId: 'Q4pArTy7JcW9aQx4VoZk0',
                summary: '仲間が増える',
                presenceChangeCount: 0,
                relationshipChangeCount: 0,
                scenes: [
                    {
                        publicId: 'S4dOgGy7JcW9aQx4VoZk0',
                        summary: '犬と出会う',
                        presenceChangeCount: 1,
                        relationshipChangeCount: 1,
                    },
                    {
                        publicId: monkeySceneId,
                        summary: '猿と出会う',
                        presenceChangeCount: 2,
                        relationshipChangeCount: 3,
                    },
                    {
                        publicId: 'S6kIjIu7JcW9aQx4VoZk0',
                        summary: '雉と出会う',
                        presenceChangeCount: 1,
                        relationshipChangeCount: 1,
                    },
                ],
            },
        ],
    },
    {
        publicId: 'L3bAtTl7JcW9aQx4VoZk0',
        summary: '鬼退治',
        presenceChangeCount: 1,
        relationshipChangeCount: 3,
        sequences: [],
    },
];

type RelationshipChangeData = App.Data.RelationshipMap.RelationshipChangeData;

const unchanged = { changedHere: false };
const changed = { changedHere: true };

function relationship(
    source: { publicId: string },
    target: { publicId: string },
    label: string,
    { changedHere } = unchanged,
): App.Data.RelationshipMap.RelationshipData {
    return {
        sourcePublicId: source.publicId,
        targetPublicId: target.publicId,
        label,
        changedHere,
    };
}

function relationshipChange(
    id: number,
    source: { name: string },
    target: { name: string },
    label: string | null,
    overrides: Partial<RelationshipChangeData> = {},
): RelationshipChangeData {
    return {
        publicId: `R${id}cHaNg7JcW9aQx4VoZk0`,
        sourceName: source.name,
        targetName: target.name,
        label,
        isEffective: true,
        overriddenBy: null,
        absentCharacterNames: [],
        ...overrides,
    };
}

const entered = { enteredHere: true };
const stayed = { enteredHere: false };

const meta = {
    title: 'RelationshipMap/RelationshipMapPage',
    component: RelationshipMapPage,
    args: {
        storyTitle: '桃太郎',
        storiesHref: '/stories',
        structureHref: `${storyPath}/structure`,
        createCharacterHref: `${storyPath}/characters/create`,
        navItems: [
            {
                label: '相関図',
                href: `${storyPath}/relationship-map`,
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        positionHref: (position) =>
            `${storyPath}/relationship-map?position=${position}`,
        lines,
        startPresenceChangeCount: 0,
        startRelationshipChangeCount: 0,
        exitedCharacters: [],
        presenceChanges: [],
        relationships: [],
        hiddenRelationshipCount: 0,
        endedRelationships: [],
        relationshipChanges: [],
        processing: false,
        onEnter: fn(),
        onSelectCharacter: fn(),
        onDeleteChange: fn(),
        onAddRelationship: fn(),
        onSelectRelationship: fn(),
        onDeleteRelationshipChange: fn(),
    },
} satisfies Meta<typeof RelationshipMapPage>;

export default meta;

type Story = StoryObj<typeof meta>;

type Canvas = ReturnType<typeof within>;

const enterButton = { name: '人物を登場させる' };
const addRelationshipButton = { name: '関係を追加' };

/** 図の人物。「登場」の印が付いていれば、名前の後に付ける */
function shownCharacters(canvas: Canvas) {
    return within(canvas.getByRole('list', { name: '登場している人物' }))
        .getAllByRole('listitem')
        .map((item) => {
            const name = within(item).getByRole('button').textContent;

            return within(item).queryByText('登場') ? `${name}（登場）` : name;
        });
}

/** 図の関係。この位置で変わって太い線になっていれば、ラベルの後に付ける */
function shownRelationships(canvas: Canvas) {
    const list = canvas.getByRole('list', {
        name: '登場している人物どうしの関係',
    });
    const lines = [
        ...(list.parentElement?.querySelectorAll('path[stroke-width]') ?? []),
    ];

    return within(list)
        .getAllByRole('button')
        .map((button, i) => {
            const isThick = Number(lines[i].getAttribute('stroke-width')) > 1;

            return `${button.getAttribute('aria-label')}${isThick ? '（太い線）' : ''}`;
        });
}

/** 図の枠。図が収まらなければ、この中で横にスクロールする */
function figureFrame(canvas: Canvas) {
    const frame: HTMLElement | null = canvas
        .getByRole('list', { name: '登場している人物' })
        .closest('.overflow-x-auto');

    if (!frame) {
        throw new Error('図の枠が無い');
    }

    return frame;
}

/** 図の人物全体の、左端と右端 */
function charactersExtent(canvas: Canvas) {
    const rects = within(canvas.getByRole('list', { name: '登場している人物' }))
        .getAllByRole('button')
        .map((button) => button.getBoundingClientRect());

    return {
        left: Math.min(...rects.map(({ left }) => left)),
        right: Math.max(...rects.map(({ right }) => right)),
    };
}

/** この位置に記録した変化。説明があれば、変化の後に続ける */
function shownChanges(canvas: Canvas) {
    return within(canvas.getByRole('list', { name: 'この位置に記録した変化' }))
        .getAllByRole('listitem')
        .map((item) =>
            [...item.querySelectorAll('p')].map(
                (paragraph) => paragraph.textContent,
            ),
        );
}

function band(canvas: Canvas) {
    return canvas.getByRole('navigation', { name: '構成の位置' });
}

/** 帯の位置。行き先・文字・選ばれているかを、左上から順に読み取る */
function shownPositions(canvas: Canvas) {
    return within(band(canvas))
        .getAllByRole('link')
        .map((link) => ({
            href: link.getAttribute('href'),
            text: link.textContent,
            current: link.getAttribute('aria-current') === 'true',
        }));
}

function expectedPositions(
    startPresenceChangeCount: number,
    selectedPosition: string,
) {
    const cell = (position: string, summary: string, count: number) => ({
        href: `${storyPath}/relationship-map?position=${position}`,
        text: count > 0 ? `${summary}変化${count}件` : summary,
        current: position === selectedPosition,
    });

    return [
        cell('start', '物語の始まり', startPresenceChangeCount),
        ...lines.flatMap((line) => [
            cell(
                line.publicId,
                line.summary,
                line.presenceChangeCount + line.relationshipChangeCount,
            ),
            ...line.sequences.flatMap((sequence) => [
                cell(
                    sequence.publicId,
                    sequence.summary,
                    sequence.presenceChangeCount +
                        sequence.relationshipChangeCount,
                ),
                ...sequence.scenes.map((scene) =>
                    cell(
                        scene.publicId,
                        scene.summary,
                        scene.presenceChangeCount +
                            scene.relationshipChangeCount,
                    ),
                ),
            ]),
        ]),
    ];
}

/** シーンを選んでいる。この位置で変わった人物と、変わっていない人物がいる */
export const Scene: Story = {
    args: {
        selected: { position: monkeySceneId, summary: '猿と出会う' },
        presentCharacters: [
            { ...momotaro, ...stayed },
            { ...dog, ...stayed },
            { ...monkey, ...entered },
        ],
        absentCharacters: [grandfather, grandmother, pheasant, ogre],
        presenceChanges: [
            {
                publicId: 'P1mOnKy7JcW9aQx4VoZk0',
                characterName: monkey.name,
                type: 'entrance',
                isEffective: true,
                overriddenBy: null,
            },
            {
                publicId: 'P2oLdMn7JcW9aQx4VoZk0',
                characterName: grandfather.name,
                type: 'exit',
                isEffective: false,
                overriddenBy: null,
            },
        ],
    },
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);
        await expectStoryPageTabOrder(canvasElement, '作品一覧に戻る');

        const canvas = within(canvasElement);

        await expect(
            canvas.getByRole('heading', { level: 1, name: '相関図' }),
        ).toBeVisible();
        await expect(
            canvas.getByText('桃太郎', { selector: 'main > p' }),
        ).toBeVisible();
        await expect(
            canvas.getByRole('link', { name: '作品一覧に戻る' }),
        ).toHaveAttribute('href', '/stories');
        await expect(shownPositions(canvas)).toEqual(
            expectedPositions(0, monkeySceneId),
        );
        await expect(
            canvas.getByRole('heading', {
                name: '「猿と出会う」の終わりの時点',
            }),
        ).toBeVisible();
        await expect(
            canvas.getByText(
                'ここで記録した変化は、次に変わるまで後ろの位置に引き継がれます',
            ),
        ).toBeVisible();
        await expect(shownCharacters(canvas)).toEqual([
            '桃太郎',
            '犬',
            '猿（登場）',
        ]);
        await expect(
            canvas.queryByText(/^この位置で退場/),
        ).not.toBeInTheDocument();
        await expect(shownChanges(canvas)).toEqual([
            ['猿が登場'],
            ['おじいさんが退場', '今の順番では効いていません'],
        ]);
        await expect(
            canvas.queryByRole('list', {
                name: '登場している人物どうしの関係',
            }),
        ).not.toBeInTheDocument();
        await expect(canvas.queryByText(/^太い線は/)).not.toBeInTheDocument();
        await expect(
            canvas.queryByText(/^この位置で終わった関係/),
        ).not.toBeInTheDocument();
        await expect(
            canvas.queryByText(/^登場していない人物の関係/),
        ).not.toBeInTheDocument();

        await userEvent.click(canvas.getByRole('button', enterButton));
        await expect(args.onEnter).toHaveBeenCalledTimes(1);

        await userEvent.click(canvas.getByRole('button', { name: '犬' }));
        await expect(args.onSelectCharacter).toHaveBeenCalledTimes(1);
        await expect(args.onSelectCharacter).toHaveBeenCalledWith(dog.publicId);

        await userEvent.click(
            canvas.getByRole('button', {
                name: '「おじいさんが退場」の記録を消す',
            }),
        );
        await expect(args.onDeleteChange).toHaveBeenCalledTimes(1);
        await expect(args.onDeleteChange).toHaveBeenCalledWith(
            'P2oLdMn7JcW9aQx4VoZk0',
        );
    },
};

/** ラインを選んでいる。ラインに記録した退場が、中のシーンの登場で図に表れない */
export const LineOverriddenInside: Story = {
    args: {
        selected: { position: departureId, summary: '旅立ち' },
        presentCharacters: [
            { ...momotaro, ...stayed },
            { ...dog, ...entered },
            { ...monkey, ...entered },
            { ...pheasant, ...entered },
        ],
        absentCharacters: [grandfather, grandmother, ogre],
        exitedCharacters: [grandfather, grandmother],
        presenceChanges: [
            {
                publicId: 'P3dOgEx7JcW9aQx4VoZk0',
                characterName: dog.name,
                type: 'exit',
                isEffective: false,
                overriddenBy: {
                    position: 'S4dOgGy7JcW9aQx4VoZk0',
                    summary: '犬と出会う',
                },
            },
        ],
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(shownPositions(canvas)).toEqual(
            expectedPositions(0, departureId),
        );
        await expect(shownCharacters(canvas)).toEqual([
            '桃太郎',
            '犬（登場）',
            '猿（登場）',
            '雉（登場）',
        ]);
        await expect(
            canvas.getByText('この位置で退場: おじいさん、おばあさん'),
        ).toBeVisible();
        await expect(shownChanges(canvas)).toEqual([
            [
                '犬が退場',
                '今の順番では効いていません',
                '中の「犬と出会う」で登場するため、図に残ります',
            ],
        ]);
        await expect(
            within(
                canvas.getByRole('list', { name: 'この位置に記録した変化' }),
            ).getByRole('link', { name: '犬と出会う' }),
        ).toHaveAttribute(
            'href',
            `${storyPath}/relationship-map?position=S4dOgGy7JcW9aQx4VoZk0`,
        );
    },
};

/** 両方の向きの関係がある。この位置で始まった関係と、前から続く関係がある */
export const Relationships: Story = {
    args: {
        ...Scene.args,
        relationships: [
            relationship(dog, momotaro, '忠誠'),
            relationship(dog, monkey, '反発', changed),
            relationship(monkey, momotaro, '忠誠', changed),
            relationship(monkey, dog, '対抗心', changed),
        ],
        hiddenRelationshipCount: 4,
        relationshipChanges: [
            relationshipChange(1, monkey, momotaro, '忠誠'),
            relationshipChange(2, dog, monkey, '反発'),
            relationshipChange(3, monkey, dog, '対抗心'),
        ],
    },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(shownRelationships(canvas)).toEqual([
            '犬 → 桃太郎「忠誠」を編集',
            '犬 → 猿「反発」（この位置で変化）を編集（太い線）',
            '猿 → 桃太郎「忠誠」（この位置で変化）を編集（太い線）',
            '猿 → 犬「対抗心」（この位置で変化）を編集（太い線）',
        ]);
        await expect(
            canvas.getByText('太い線は、この位置で変わった関係です'),
        ).toBeVisible();
        await expect(
            canvas.getByText(
                '登場していない人物の関係が4件あります。2人とも登場すると図に表れます',
            ),
        ).toBeVisible();
        await expect(shownChanges(canvas)).toEqual([
            ['猿が登場'],
            ['おじいさんが退場', '今の順番では効いていません'],
            ['猿 → 桃太郎「忠誠」'],
            ['犬 → 猿「反発」'],
            ['猿 → 犬「対抗心」'],
        ]);

        await userEvent.click(
            canvas.getByRole('button', addRelationshipButton),
        );
        await expect(args.onAddRelationship).toHaveBeenCalledTimes(1);

        await userEvent.click(
            canvas.getByRole('button', {
                name: '猿 → 犬「対抗心」（この位置で変化）を編集',
            }),
        );
        await expect(args.onSelectRelationship).toHaveBeenCalledTimes(1);
        await expect(args.onSelectRelationship).toHaveBeenCalledWith(
            relationship(monkey, dog, '対抗心', changed),
        );

        await userEvent.click(
            canvas.getByRole('button', {
                name: '「犬 → 猿「反発」」の記録を消す',
            }),
        );
        await expect(args.onDeleteRelationshipChange).toHaveBeenCalledTimes(1);
        await expect(args.onDeleteRelationshipChange).toHaveBeenCalledWith(
            relationshipChange(2, dog, monkey, '反発').publicId,
        );
        await expect(args.onDeleteChange).not.toHaveBeenCalled();
    },
};

/** この位置で、ラベルが変わった関係と、終わった関係がある */
export const RelationshipChangedAndEnded: Story = {
    args: {
        selected: { position: 'L3bAtTl7JcW9aQx4VoZk0', summary: '鬼退治' },
        presentCharacters: [
            { ...momotaro, ...stayed },
            { ...dog, ...stayed },
            { ...monkey, ...stayed },
            { ...pheasant, ...stayed },
            { ...ogre, ...entered },
        ],
        absentCharacters: [grandfather, grandmother],
        presenceChanges: [
            {
                publicId: 'P8oGrEn7JcW9aQx4VoZk0',
                characterName: ogre.name,
                type: 'entrance',
                isEffective: true,
                overriddenBy: null,
            },
        ],
        relationships: [
            relationship(momotaro, ogre, '討伐', changed),
            relationship(dog, momotaro, '忠誠'),
            relationship(dog, monkey, '信頼', changed),
            relationship(monkey, momotaro, '忠誠'),
            relationship(pheasant, momotaro, '忠誠'),
        ],
        hiddenRelationshipCount: 4,
        endedRelationships: [
            {
                sourceName: monkey.name,
                targetName: dog.name,
                label: '対抗心',
            },
        ],
        relationshipChanges: [
            relationshipChange(1, momotaro, ogre, '討伐'),
            relationshipChange(2, dog, monkey, '信頼'),
            relationshipChange(3, monkey, dog, null),
        ],
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(shownRelationships(canvas)).toEqual([
            '桃太郎 → 鬼「討伐」（この位置で変化）を編集（太い線）',
            '犬 → 桃太郎「忠誠」を編集',
            '犬 → 猿「信頼」（この位置で変化）を編集（太い線）',
            '猿 → 桃太郎「忠誠」を編集',
            '雉 → 桃太郎「忠誠」を編集',
        ]);
        await expect(
            canvas.getByText('この位置で終わった関係: 猿 → 犬「対抗心」'),
        ).toBeVisible();
        await expect(shownChanges(canvas)).toEqual([
            ['鬼が登場'],
            ['桃太郎 → 鬼「討伐」'],
            ['犬 → 猿「信頼」'],
            ['猿 → 犬 の関係が終わる'],
        ]);
    },
};

/** 記録した関係の変化が、効いていないか、図に表れない */
export const RelationshipChangeNotes: Story = {
    args: {
        selected: { position: departureId, summary: '旅立ち' },
        presentCharacters: [
            { ...momotaro, ...stayed },
            { ...dog, ...entered },
            { ...monkey, ...entered },
            { ...pheasant, ...entered },
        ],
        absentCharacters: [grandfather, grandmother, ogre],
        relationships: [
            relationship(dog, momotaro, '忠誠', changed),
            relationship(dog, monkey, '反発', changed),
            relationship(pheasant, momotaro, '忠誠', changed),
        ],
        hiddenRelationshipCount: 1,
        relationshipChanges: [
            relationshipChange(1, dog, monkey, '無関心', {
                overriddenBy: {
                    position: {
                        position: monkeySceneId,
                        summary: '猿と出会う',
                    },
                    label: '反発',
                },
            }),
            relationshipChange(2, monkey, dog, '警戒', {
                overriddenBy: {
                    position: {
                        position: monkeySceneId,
                        summary: '猿と出会う',
                    },
                    label: null,
                },
            }),
            relationshipChange(3, pheasant, momotaro, null, {
                isEffective: false,
                overriddenBy: {
                    position: {
                        position: 'S6kIjIu7JcW9aQx4VoZk0',
                        summary: '雉と出会う',
                    },
                    label: '忠誠',
                },
            }),
            relationshipChange(4, grandfather, grandmother, '夫婦', {
                isEffective: false,
                absentCharacterNames: [grandfather.name, grandmother.name],
            }),
        ],
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(shownChanges(canvas)).toEqual([
            [
                '犬 → 猿「無関心」',
                '中の「猿と出会う」で「反発」に変わるため、図には表れません',
            ],
            [
                '猿 → 犬「警戒」',
                '中の「猿と出会う」で終わるため、図には表れません',
            ],
            [
                '雉 → 桃太郎 の関係が終わる',
                '今の順番では効いていません',
                '中の「雉と出会う」で「忠誠」が始まるため、この位置の終わりには残っています',
            ],
            [
                'おじいさん → おばあさん「夫婦」',
                '今の順番では効いていません',
                'おじいさんとおばあさんが登場していないため、図には表れません',
            ],
        ]);

        const links = within(
            canvas.getByRole('list', { name: 'この位置に記録した変化' }),
        ).getAllByRole('link');

        await expect(links.map((link) => link.getAttribute('href'))).toEqual(
            [monkeySceneId, monkeySceneId, 'S6kIjIu7JcW9aQx4VoZk0'].map(
                (position) =>
                    `${storyPath}/relationship-map?position=${position}`,
            ),
        );
    },
};

/** ラインに記録した登場が、中のシーンの退場で図に表れない */
export const EntranceOverriddenInside: Story = {
    args: {
        selected: { position: departureId, summary: '旅立ち' },
        presentCharacters: [
            { ...momotaro, ...stayed },
            { ...dog, ...entered },
            { ...monkey, ...entered },
            { ...pheasant, ...entered },
        ],
        absentCharacters: [grandfather, grandmother, villager, ogre],
        presenceChanges: [
            {
                publicId: 'P4jIiEn7JcW9aQx4VoZk0',
                characterName: villager.name,
                type: 'entrance',
                isEffective: true,
                overriddenBy: {
                    position: dangoId,
                    summary: 'きびだんごを受け取る',
                },
            },
        ],
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(shownChanges(canvas)).toEqual([
            [
                '村人が登場',
                '中の「きびだんごを受け取る」で退場するため、図には表れません',
            ],
        ]);
    },
};

/** 構成があるときに、物語の始まりを選んでいる */
export const Start: Story = {
    args: {
        startPresenceChangeCount: 1,
        selected: { position: 'start', summary: null },
        presentCharacters: [{ ...grandfather, ...entered }],
        absentCharacters: [momotaro, grandmother, dog, monkey, pheasant, ogre],
        presenceChanges: [
            {
                publicId: 'P5sTaRt7JcW9aQx4VoZk0',
                characterName: grandfather.name,
                type: 'entrance',
                isEffective: true,
                overriddenBy: null,
            },
        ],
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(shownPositions(canvas)).toEqual(
            expectedPositions(1, 'start'),
        );
        await expect(
            canvas.getByRole('heading', { name: '物語の始まり' }),
        ).toBeVisible();
        await expect(shownCharacters(canvas)).toEqual(['おじいさん（登場）']);
        await expect(
            canvas.getByRole('button', addRelationshipButton),
        ).toBeDisabled();
        await expect(shownChanges(canvas)).toEqual([['おじいさんが登場']]);
    },
};

/** その時点で誰も登場していない */
export const NobodyPresent: Story = {
    args: {
        selected: { position: birthId, summary: '誕生' },
        presentCharacters: [],
        absentCharacters: [momotaro, grandfather],
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(
            canvas.getByText('この時点で登場している人物はいません'),
        ).toBeVisible();
        await expect(
            canvas.queryByRole('list', { name: '登場している人物' }),
        ).not.toBeInTheDocument();
        await expect(
            canvas.queryByText(/^この位置で退場/),
        ).not.toBeInTheDocument();
        await expect(canvas.getByText('変化はありません')).toBeVisible();
        await expect(
            canvas.getByRole('button', addRelationshipButton),
        ).toBeDisabled();
        await expect(canvas.getByRole('button', enterButton)).toBeEnabled();
    },
};

/** 全員が登場していて、登場させる人物が残っていない */
export const EveryonePresent: Story = {
    args: {
        selected: { position: birthId, summary: '誕生' },
        presentCharacters: [
            { ...momotaro, ...entered },
            { ...grandfather, ...stayed },
        ],
        absentCharacters: [],
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(shownCharacters(canvas)).toEqual([
            '桃太郎（登場）',
            'おじいさん',
        ]);
        await expect(canvas.getByRole('button', enterButton)).toBeDisabled();
    },
};

/** 構成がまだない */
export const WithoutStructure: Story = {
    args: {
        lines: [],
        startPresenceChangeCount: 2,
        selected: { position: 'start', summary: null },
        presentCharacters: [
            { ...momotaro, ...entered },
            { ...dog, ...entered },
        ],
        absentCharacters: [monkey],
        presenceChanges: [momotaro, dog].map(({ name }, i) => ({
            publicId: `P6sTaRt7JcW9aQx4VoZk${i}`,
            characterName: name,
            type: 'entrance' as const,
            isEffective: true,
            overriddenBy: null,
        })),
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(
            canvas.getByText(/^まだ構成がありません。/),
        ).toHaveTextContent(
            'まだ構成がありません。構成にラインを追加すると、その位置ごとに変化を記録できます。',
        );
        await expect(
            canvas.getByRole('link', { name: '構成' }),
        ).toHaveAttribute('href', `${storyPath}/structure`);
        await expect(
            canvas.queryByRole('navigation', { name: '構成の位置' }),
        ).not.toBeInTheDocument();
        await expect(
            canvas.getByRole('heading', { name: '物語の始まり' }),
        ).toBeVisible();
        await expect(shownCharacters(canvas)).toEqual([
            '桃太郎（登場）',
            '犬（登場）',
        ]);
        await expect(shownChanges(canvas)).toEqual([
            ['桃太郎が登場'],
            ['犬が登場'],
        ]);
        await expect(canvas.getByRole('button', enterButton)).toBeEnabled();
    },
};

/** 登場人物がまだ 1 人もいない */
export const WithoutCharacters: Story = {
    args: {
        lines: [],
        selected: { position: 'start', summary: null },
        presentCharacters: [],
        absentCharacters: [],
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(
            canvas.getByText(/^まだ登場人物がいません。/),
        ).toHaveTextContent(
            'まだ登場人物がいません。先に登場人物を追加してください。',
        );
        await expect(
            canvas.getByRole('link', { name: '登場人物を追加' }),
        ).toHaveAttribute('href', `${storyPath}/characters/create`);
        await expect(
            canvas.getByRole('button', addRelationshipButton),
        ).toBeDisabled();
        await expect(canvas.getByRole('button', enterButton)).toBeDisabled();
    },
};

export const ManyAndLong: Story = {
    args: {
        storyTitle: 'あ'.repeat(100),
        lines: Array.from({ length: 4 }, (_, i) => ({
            publicId: `L8vMd3XqTf6RzN1sLb5Y${i}`,
            summary:
                i === 0
                    ? 'とても長い概要のライン'.repeat(23)
                    : `ライン ${i + 1}`,
            presenceChangeCount: i,
            relationshipChangeCount: 0,
            sequences: Array.from({ length: 3 }, (_, j) => ({
                publicId: `Q8vMd3XqTf6RzN1sLb5${i}${j}`,
                summary: `シークエンス ${i + 1}-${j + 1}`,
                presenceChangeCount: 0,
                relationshipChangeCount: 0,
                scenes: Array.from({ length: 4 }, (_, k) => ({
                    publicId: `S8vMd3XqTf6RzN1sLb${i}${j}${k}`,
                    summary: `シーン ${i + 1}-${j + 1}-${k + 1}`,
                    presenceChangeCount: k,
                    relationshipChangeCount: 0,
                })),
            })),
        })),
        selected: {
            position: 'L8vMd3XqTf6RzN1sLb5Y0',
            summary: 'とても長い概要のライン'.repeat(23),
        },
        presentCharacters: Array.from({ length: 24 }, (_, i) => ({
            publicId: `C8vMd3XqTf6RzN1sLb5${String(i).padStart(2, '0')}`,
            name: i === 1 ? 'a'.repeat(255) : `村人 ${i + 1}`,
            enteredHere: i % 5 === 0,
        })),
        absentCharacters: [ogre],
        presenceChanges: [
            {
                publicId: 'P7lOnGg7JcW9aQx4VoZk0',
                characterName: 'a'.repeat(255),
                type: 'entrance',
                isEffective: true,
                overriddenBy: null,
            },
        ],
    },
    play: async ({ canvasElement }) => {
        await expectStoryNavPosition(canvasElement);

        const canvas = within(canvasElement);

        await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
            canvasElement.clientWidth,
        );
        await expect(band(canvas).scrollWidth).toBeGreaterThan(
            band(canvas).clientWidth,
        );
        await expect(shownCharacters(canvas)).toHaveLength(24);

        const figure = canvas.getByRole('list', { name: '登場している人物' })
            .parentElement?.parentElement;

        await expect(figure?.scrollWidth).toBeGreaterThan(
            figure?.clientWidth ?? Infinity,
        );

        const sceneLefts = within(
            canvas.getByRole('list', {
                name: '「シークエンス 2-1」のシーン',
            }),
        )
            .getAllByRole('link')
            .map((link) => link.getBoundingClientRect().left);

        await expect(sceneLefts).toHaveLength(4);
        await expect(sceneLefts).toEqual(sceneLefts.toSorted((a, b) => a - b));
        await expect(new Set(sceneLefts).size).toBe(4);
    },
};

/** 人物と関係が多く、長いラベルもある */
export const ManyRelationships: Story = {
    args: {
        selected: { position: departureId, summary: '旅立ち' },
        presentCharacters: [
            momotaro,
            grandfather,
            grandmother,
            dog,
            monkey,
            pheasant,
            ogre,
            villager,
        ].map((character) => ({ ...character, ...stayed })),
        absentCharacters: [],
        relationships: [
            relationship(momotaro, grandfather, '恩義'),
            relationship(momotaro, ogre, '討伐', changed),
            relationship(grandfather, momotaro, '育ての親'),
            relationship(grandfather, grandmother, '夫婦'),
            relationship(grandmother, momotaro, '育ての親'),
            relationship(grandmother, grandfather, '夫婦'),
            relationship(dog, momotaro, '忠誠'),
            relationship(dog, monkey, '反発'),
            relationship(monkey, momotaro, '忠誠'),
            relationship(monkey, dog, '対抗心'),
            relationship(pheasant, momotaro, '忠誠'),
            relationship(ogre, momotaro, '侮り'),
            relationship(ogre, villager, '略奪'),
            relationship(
                villager,
                ogre,
                'いつか必ず復讐したいと思っている'.repeat(15),
            ),
        ],
    },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
            canvasElement.clientWidth,
        );
        await expect(shownCharacters(canvas)).toHaveLength(8);
        await expect(shownRelationships(canvas)).toHaveLength(
            args.relationships.length,
        );
    },
};

/** 記録を消している間 */
export const Processing: Story = {
    args: { ...Relationships.args, processing: true },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        const deleteButtons = canvas.getAllByRole('button', {
            name: /の記録を消す$/,
        });

        await expect(deleteButtons).toHaveLength(5);

        for (const deleteButton of deleteButtons) {
            await expect(deleteButton).toBeDisabled();
        }
    },
};

export const WideScreen: Story = {
    args: ManyAndLong.args,
    globals: { viewport: { value: 'wide' } },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);

        await expectStoryNavPosition(canvasElement);
        await expect(shownCharacters(canvas)).toHaveLength(24);
        await expectFullWidth(canvasElement, band(canvas));
        await expect(
            canvas
                .getByRole('list', { name: '登場している人物' })
                .getBoundingClientRect().width,
        ).toBeGreaterThan(readableWidth);

        for (const text of [
            canvas.getByText(args.storyTitle),
            canvas.getByRole('heading', { name: /の終わりの時点$/ }),
            canvas.getByRole('list', { name: 'この位置に記録した変化' }),
        ]) {
            await expectReadableWidth(text);
        }

        await expectNoPageOverflow(canvasElement);
    },
};

/** 広い画面で、関係の線とその下の説明がある */
export const WideScreenWithRelationships: Story = {
    args: RelationshipChangedAndEnded.args,
    globals: { viewport: { value: 'wide' } },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);
        const frame = figureFrame(canvas);

        await expectStoryNavPosition(canvasElement);
        await expect(shownCharacters(canvas)).toHaveLength(
            args.presentCharacters.length,
        );
        await expect(shownRelationships(canvas)).toHaveLength(
            args.relationships.length,
        );
        await expectFullWidth(canvasElement, frame);

        const { left, right } = charactersExtent(canvas);
        const { left: frameLeft, right: frameRight } =
            frame.getBoundingClientRect();

        await expect(
            Math.abs(left - frameLeft - (frameRight - right)),
        ).toBeLessThanOrEqual(1);

        const { width } = canvasElement.style;
        canvasElement.style.width = '1200px';

        try {
            const narrowed = charactersExtent(canvas);

            await expect(frame.getBoundingClientRect().width).toBeLessThan(
                frameRight - frameLeft,
            );
            await expect(narrowed.right - narrowed.left).toBeCloseTo(
                right - left,
                0,
            );
        } finally {
            canvasElement.style.width = width;
        }

        for (const text of [
            canvas.getByText('太い線は、この位置で変わった関係です'),
            canvas.getByText(/^この位置で終わった関係/),
            canvas.getByText(/^登場していない人物の関係/),
            canvas.getByRole('list', { name: 'この位置に記録した変化' }),
        ]) {
            await expectReadableWidth(text);
        }

        await expectNoPageOverflow(canvasElement);
    },
};
