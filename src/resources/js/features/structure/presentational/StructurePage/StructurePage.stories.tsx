import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
    expectFullWidth,
    expectNoPageOverflow,
    expectReadableWidth,
    expectStoryNavPosition,
    expectStoryPageTabOrder,
} from '@/test/helpers/story-page-layout';
import { type MoveDestination, StructurePage } from '.';

const meta = {
    title: 'Structure/StructurePage',
    component: StructurePage,
    args: {
        storyTitle: '星降る街の記録',
        storiesHref: '/stories',
        navItems: [
            {
                label: '構成',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/structure',
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        onAddLine: fn(),
        onAddSequence: fn(),
        onAddScene: fn(),
        onSelectLine: fn(),
        onSelectSequence: fn(),
        onSelectScene: fn(),
        moving: null,
        moveProcessing: false,
        onStartMove: fn(),
        onCancelMove: fn(),
        onMove: fn(),
    },
} satisfies Meta<typeof StructurePage>;

export default meta;

type Story = StoryObj<typeof meta>;

type Lines = App.Data.Structure.LineData[];

const threeTierLines: Lines = [
    {
        publicId: 'L8vMd3XqTf6RzN1sLb5Yw',
        summary: '灯台の街に着く',
        detail: '星が降らなくなった街に、灯守の見習いとしてミオがやって来る。',
        presenceChangeCount: 0,
        relationshipChangeCount: 0,
        sequences: [
            {
                publicId: 'Q2HgPu7JcW9aQx4VoZk0B',
                summary: '街の入口',
                detail: null,
                presenceChangeCount: 0,
                relationshipChangeCount: 0,
                scenes: [
                    {
                        publicId: 'S5nRt1CyEi8DmU6jGf3Lp',
                        summary: '最終列車を降りる',
                        detail: '駅にはミオのほかに誰もいない。遠くに消えた灯台が見える。',
                        presenceChangeCount: 0,
                        relationshipChangeCount: 0,
                    },
                    {
                        publicId: 'S4BzYh9LoKs2FpN7dTq6M',
                        summary: '灯台守と出会う',
                        detail: null,
                        presenceChangeCount: 0,
                        relationshipChangeCount: 0,
                    },
                ],
            },
            {
                publicId: 'Q9LoKs2FpN7dTq6Mw4BzY',
                summary: '見習いの日々',
                detail: '灯台の仕事を覚えながら、街の人が星の話を避けることに気づく。',
                presenceChangeCount: 0,
                relationshipChangeCount: 0,
                scenes: [
                    {
                        publicId: 'S1CyEi8DmU6jGf3LpS5nR',
                        summary: '星の記録帳を見つける',
                        detail: '最後の頁だけが破り取られている。',
                        presenceChangeCount: 0,
                        relationshipChangeCount: 0,
                    },
                ],
            },
        ],
    },
    {
        publicId: 'L3XqTf6RzN1sLb5YwK8vM',
        summary: '星が消えた理由を追う',
        detail: null,
        presenceChangeCount: 0,
        relationshipChangeCount: 0,
        sequences: [
            {
                publicId: 'Q7JcW9aQx4VoZk0Be2HgP',
                summary: '破られた頁を探す',
                detail: null,
                presenceChangeCount: 0,
                relationshipChangeCount: 0,
                scenes: [],
            },
        ],
    },
    {
        publicId: 'L6RzN1sLb5YwK8vMd3XqT',
        summary: '灯台に火がともる',
        detail: null,
        presenceChangeCount: 0,
        relationshipChangeCount: 0,
        sequences: [],
    },
];

/** リストの直下の項目。入れ子のリストの項目は含めない */
function itemsOf(list: HTMLElement) {
    return [...list.children] as HTMLElement[];
}

/** 画面に出ている入れ子を、単位の概要だけで読み取る */
function shownTree(canvasElement: HTMLElement) {
    const summaryOf = (item: HTMLElement) =>
        within(item).getAllByRole('button')[0].textContent;
    const nested = (item: HTMLElement, name: string) => {
        const list = within(item).queryByRole('list', { name });

        return list ? itemsOf(list) : [];
    };
    const lines = within(canvasElement).getByRole('list', { name: 'ライン' });

    return itemsOf(lines).map((line) => {
        const summary = summaryOf(line);

        return {
            summary,
            sequences: nested(line, `「${summary}」のシークエンス`).map(
                (sequence) => {
                    const sequenceSummary = summaryOf(sequence);

                    return {
                        summary: sequenceSummary,
                        scenes: nested(
                            sequence,
                            `「${sequenceSummary}」のシーン`,
                        ).map(summaryOf),
                    };
                },
            ),
        };
    });
}

function expectedTree(lines: Lines) {
    return lines.map((line) => ({
        summary: line.summary,
        sequences: line.sequences.map((sequence) => ({
            summary: sequence.summary,
            scenes: sequence.scenes.map((scene) => scene.summary),
        })),
    }));
}

/** 渡した順に左から右へ並んでいる */
async function expectLeftToRight(elements: HTMLElement[]) {
    const lefts = elements.map(
        (element) => element.getBoundingClientRect().left,
    );

    for (const [i, left] of lefts.slice(1).entries()) {
        await expect(left).toBeGreaterThan(lefts[i]);
    }
}

/** 単位全体に広がる概要のボタンに隠れず、押せる */
async function expectOnTop(button: HTMLElement) {
    button.scrollIntoView({ block: 'center', inline: 'center' });
    const { left, top, width, height } = button.getBoundingClientRect();
    await expect(
        button.contains(
            document.elementFromPoint(left + width / 2, top + height / 2),
        ),
    ).toBe(true);
}

function moveButtonName(summary: string) {
    return `「${summary}」を動かす`;
}

type ExpectedDestination = MoveDestination & { place: string };

/** 動かす先を選ぶ間の画面。動かす先は、時系列の順に渡す */
async function expectChoosing(
    canvasElement: HTMLElement,
    args: NonNullable<Story['args']> & { lines: Lines },
    {
        guide,
        summary,
        destinations,
    }: { guide: string; summary: string; destinations: ExpectedDestination[] },
) {
    const canvas = within(canvasElement);

    await expect(canvas.getByText(guide)).toBeVisible();

    // 単位はどれも見えているが、動かす以外の操作はできない
    const sequences = args.lines.flatMap((line) => line.sequences);
    const scenes = sequences.flatMap((sequence) => sequence.scenes);

    for (const unit of [...args.lines, ...sequences, ...scenes]) {
        await expect(canvas.getByText(unit.summary)).toBeVisible();
    }

    await expect(
        within(canvas.getByRole('main'))
            .getAllByRole('button')
            .map(
                (button) =>
                    button.getAttribute('aria-label') ?? button.textContent,
            )
            .toSorted(),
    ).toEqual(
        [
            '動かすのをやめる',
            moveButtonName(summary),
            ...destinations.map(({ place }) => `ここへ動かす（${place}）`),
        ].toSorted(),
    );
    await expect(
        canvas.getByRole('button', { name: moveButtonName(summary) }),
    ).toHaveAttribute('aria-pressed', 'true');

    // 動かす先も単位も、時系列の順に左から右へ並ぶ
    await expectLeftToRight(
        canvas.getAllByRole('button', { name: /^ここへ動かす/ }),
    );

    for (const list of canvas.getAllByRole('list', {
        name: /^ライン$|のシークエンス$|のシーン$/,
    })) {
        await expectLeftToRight(itemsOf(list));
    }

    await expectNoPageOverflow(canvasElement);
}

/** 動かす先と、やめるボタンを押したときに、ページに伝わる値 */
async function expectMoveHandlers(
    canvasElement: HTMLElement,
    args: Pick<
        NonNullable<Story['args']>,
        'onMove' | 'onCancelMove' | 'onStartMove'
    >,
    summary: string,
    destinations: ExpectedDestination[],
) {
    const canvas = within(canvasElement);

    for (const [i, { place, ...destination }] of destinations.entries()) {
        await userEvent.click(
            canvas.getByRole('button', { name: `ここへ動かす（${place}）` }),
        );
        await expect(args.onMove).toHaveBeenCalledTimes(i + 1);
        await expect(args.onMove).toHaveBeenLastCalledWith(destination);
    }

    await expect(args.onCancelMove).not.toHaveBeenCalled();

    for (const [i, name] of [
        '動かすのをやめる',
        moveButtonName(summary),
    ].entries()) {
        await userEvent.click(canvas.getByRole('button', { name }));
        await expect(args.onCancelMove).toHaveBeenCalledTimes(i + 1);
    }

    await expect(args.onStartMove).not.toHaveBeenCalled();
}

export const Default: Story = {
    args: {
        lines: threeTierLines,
    },
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);
        await expectStoryPageTabOrder(canvasElement, '作品一覧に戻る');

        const canvas = within(canvasElement);
        const unitButton = (name: string) =>
            canvas.getByRole('button', { name });

        await expect(
            canvas.getByRole('heading', { level: 1, name: '構成' }),
        ).toBeVisible();
        await expect(canvas.getByText(args.storyTitle)).toBeVisible();
        await expect(
            canvas.getByRole('link', { name: '作品一覧に戻る' }),
        ).toHaveAttribute('href', args.storiesHref);
        await expect(
            within(canvas.getByRole('navigation', { name: '作品内ナビ' }))
                .getAllByRole('link')
                .map((link) => link.getAttribute('href')),
        ).toEqual(args.navItems.map((item) => item.href));
        await expect(
            canvas.getByText('左から右へ、時系列の順に並びます'),
        ).toBeVisible();

        await expect(shownTree(canvasElement)).toEqual(
            expectedTree(args.lines),
        );

        const sequences = args.lines.flatMap((line) => line.sequences);
        const scenes = sequences.flatMap((sequence) => sequence.scenes);

        // 段ごとに上から下へ、同じ段の中は時系列の順に左から右へ並ぶ
        const rows = [args.lines, sequences, scenes].map((units) =>
            units.map(({ summary }) => unitButton(summary)),
        );

        for (const row of rows) {
            await expectLeftToRight(row);
        }

        const [lineTops, sequenceTops, sceneTops] = rows.map((row) =>
            row.map((element) => element.getBoundingClientRect().top),
        );
        await expect(Math.min(...sequenceTops)).toBeGreaterThan(
            Math.max(...lineTops),
        );
        await expect(Math.min(...sceneTops)).toBeGreaterThan(
            Math.max(...sequenceTops),
        );

        for (const { detail } of [...args.lines, ...sequences, ...scenes]) {
            if (detail !== null) {
                await expect(canvas.getByText(detail)).toBeVisible();
            }
        }

        for (const { units, onSelect } of [
            { units: args.lines, onSelect: args.onSelectLine },
            { units: sequences, onSelect: args.onSelectSequence },
            { units: scenes, onSelect: args.onSelectScene },
        ]) {
            for (const [i, { publicId, summary }] of units.entries()) {
                await userEvent.click(unitButton(summary));
                await expect(onSelect).toHaveBeenCalledTimes(i + 1);
                await expect(onSelect).toHaveBeenLastCalledWith(publicId);
            }
        }

        for (const onAdd of [
            args.onAddLine,
            args.onAddSequence,
            args.onAddScene,
        ]) {
            await expect(onAdd).not.toHaveBeenCalled();
        }

        for (const { units, label, onAdd } of [
            {
                units: args.lines,
                label: 'シークエンスを追加',
                onAdd: args.onAddSequence,
            },
            { units: sequences, label: 'シーンを追加', onAdd: args.onAddScene },
        ]) {
            for (const [i, { publicId, summary }] of units.entries()) {
                const button = unitButton(`「${summary}」に${label}`);

                await expectOnTop(button);
                await userEvent.click(button);
                await expect(onAdd).toHaveBeenCalledTimes(i + 1);
                await expect(onAdd).toHaveBeenLastCalledWith(publicId);
            }
        }

        const movableUnits = [
            ...args.lines.map((line) => ({ unit: 'line', ...line })),
            ...sequences.map((sequence) => ({ unit: 'sequence', ...sequence })),
            ...scenes.map((scene) => ({ unit: 'scene', ...scene })),
        ];

        await expect(args.onStartMove).not.toHaveBeenCalled();

        for (const [i, { unit, publicId, summary }] of movableUnits.entries()) {
            const button = unitButton(moveButtonName(summary));

            await expect(button).toHaveAttribute('aria-pressed', 'false');
            await expectOnTop(button);
            await userEvent.click(button);
            await expect(args.onStartMove).toHaveBeenCalledTimes(i + 1);
            await expect(args.onStartMove).toHaveBeenLastCalledWith({
                unit,
                publicId,
            });
        }

        await expect(
            canvas.queryByRole('button', { name: /^ここへ動かす/ }),
        ).not.toBeInTheDocument();
        await expect(
            canvas.queryByRole('button', { name: '動かすのをやめる' }),
        ).not.toBeInTheDocument();

        await userEvent.click(unitButton('ラインを追加'));
        await expect(args.onAddLine).toHaveBeenCalledTimes(1);
        await expect(args.onSelectLine).toHaveBeenCalledTimes(
            args.lines.length,
        );
        await expect(args.onSelectSequence).toHaveBeenCalledTimes(
            sequences.length,
        );
        await expect(args.onSelectScene).toHaveBeenCalledTimes(scenes.length);
    },
};

export const LinesOnly: Story = {
    args: {
        lines: ['灯台の街に着く', '星が消えた理由を追う'].map((summary, i) => ({
            publicId: `L8vMd3XqTf6RzN1sLb5Y${i}`,
            summary,
            detail: null,
            presenceChangeCount: 0,
            relationshipChangeCount: 0,
            sequences: [],
        })),
    },
    play: async ({ args, canvasElement }) => {
        await expect(shownTree(canvasElement)).toEqual(
            expectedTree(args.lines),
        );
        await expect(
            within(canvasElement).getAllByRole('list', {
                name: /ライン|のシークエンス|のシーン/,
            }),
        ).toHaveLength(1);
    },
};

export const Empty: Story = {
    args: { lines: [] },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(canvas.getByText('まだラインがありません')).toBeVisible();
        await expect(
            canvas.getByText(
                '物語の大きな筋道をラインとして追加すると、その中にシークエンスとシーンを書けます。',
            ),
        ).toBeVisible();
        await expect(
            canvas.queryByRole('list', { name: 'ライン' }),
        ).not.toBeInTheDocument();
        await expect(
            canvas.queryByText('左から右へ、時系列の順に並びます'),
        ).not.toBeInTheDocument();

        await userEvent.click(
            canvas.getByRole('button', { name: 'ラインを追加' }),
        );
        await expect(args.onAddLine).toHaveBeenCalledTimes(1);
    },
};

export const LongText: Story = {
    args: {
        storyTitle: 'あ'.repeat(100),
        lines: [
            {
                publicId: 'L8vMd3XqTf6RzN1sLb5Yw',
                summary: 'とても長い概要のライン'.repeat(23),
                detail: '長い詳細を書いたときの見え方です。'.repeat(20),
                presenceChangeCount: 0,
                relationshipChangeCount: 0,
                sequences: [
                    {
                        publicId: 'Q2HgPu7JcW9aQx4VoZk0B',
                        summary: 'とても長い概要の場面'.repeat(25),
                        detail: '長い詳細を書いたときの見え方です。'.repeat(20),
                        presenceChangeCount: 0,
                        relationshipChangeCount: 0,
                        scenes: [
                            {
                                publicId: 'S5nRt1CyEi8DmU6jGf3Lp',
                                summary: 'a'.repeat(255),
                                detail: 'a'.repeat(1000),
                                presenceChangeCount: 0,
                                relationshipChangeCount: 0,
                            },
                            {
                                publicId: 'S4BzYh9LoKs2FpN7dTq6M',
                                summary: '短い概要',
                                detail: null,
                                presenceChangeCount: 0,
                                relationshipChangeCount: 0,
                            },
                        ],
                    },
                ],
            },
        ],
    },
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);

        const canvas = within(canvasElement);
        const title = canvas.getByText(args.storyTitle);

        // 作品名は折り返して全文を出す
        await expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
        await expect(title.scrollHeight).toBeLessThanOrEqual(
            title.clientHeight,
        );

        const [line] = args.lines;
        const [sequence] = line.sequences;
        const [scene, shortScene] = sequence.scenes;

        // 長い概要は 3 行、長い詳細は 2 行で省略される
        for (const unit of [line, sequence, scene]) {
            const summary = canvas.getByText(unit.summary);
            const detail = summary
                .closest('button')
                ?.parentElement?.querySelector('p');

            if (!detail) {
                throw new Error('詳細が無い');
            }

            await expect(detail).toHaveTextContent(unit.detail ?? '');

            for (const { element, lines } of [
                { element: summary, lines: 3 },
                { element: detail, lines: 2 },
            ]) {
                await expect(element.clientHeight).toBeLessThanOrEqual(
                    Math.ceil(
                        parseFloat(getComputedStyle(element).lineHeight) *
                            lines,
                    ),
                );
                await expect(element.scrollHeight).toBeGreaterThan(
                    element.clientHeight,
                );
                await expect(element.scrollWidth).toBeLessThanOrEqual(
                    element.clientWidth,
                );
            }
        }

        const short = canvas.getByText(shortScene.summary);
        await expect(short.scrollHeight).toBeLessThanOrEqual(
            short.clientHeight,
        );

        await expectNoPageOverflow(canvasElement);
    },
};

export const Many: Story = {
    args: {
        lines: Array.from({ length: 4 }, (_, i) => ({
            publicId: `L8vMd3XqTf6RzN1sLb5Y${i}`,
            summary: `ライン ${i + 1}`,
            detail: `ライン ${i + 1} の詳細`,
            presenceChangeCount: 0,
            relationshipChangeCount: 0,
            sequences: Array.from({ length: 3 }, (_, j) => ({
                publicId: `Q8vMd3XqTf6RzN1sLb5${i}${j}`,
                summary: `シークエンス ${i + 1}-${j + 1}`,
                detail: null,
                presenceChangeCount: 0,
                relationshipChangeCount: 0,
                scenes: Array.from({ length: 4 }, (_, k) => ({
                    publicId: `S8vMd3XqTf6RzN1sLb${i}${j}${k}`,
                    summary: `シーン ${i + 1}-${j + 1}-${k + 1}`,
                    detail: null,
                    presenceChangeCount: 0,
                    relationshipChangeCount: 0,
                })),
            })),
        })),
    },
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);

        await expect(shownTree(canvasElement)).toEqual(
            expectedTree(args.lines),
        );

        // 横に長い分は、構成の中だけでスクロールする
        const scroller = within(canvasElement)
            .getByRole('list', { name: 'ライン' })
            .closest('.overflow-x-auto');

        if (!scroller) {
            throw new Error('横にスクロールする領域が無い');
        }

        await expect(scroller.scrollWidth).toBeGreaterThan(
            scroller.clientWidth,
        );
        await expectNoPageOverflow(canvasElement);
    },
};

const [arrivalLine, mysteryLine, lightLine] = threeTierLines;
const [entranceSequence, apprenticeSequence] = arrivalLine.sequences;
const [searchSequence] = mysteryLine.sequences;
const [trainScene, keeperScene] = entranceSequence.scenes;
const [recordScene] = apprenticeSequence.scenes;

const sceneDestinations: ExpectedDestination[] = [
    {
        place: `「${keeperScene.summary}」の後ろ`,
        parentPublicId: entranceSequence.publicId,
        afterPublicId: keeperScene.publicId,
    },
    {
        place: `「${apprenticeSequence.summary}」の先頭`,
        parentPublicId: apprenticeSequence.publicId,
        afterPublicId: null,
    },
    {
        place: `「${recordScene.summary}」の後ろ`,
        parentPublicId: apprenticeSequence.publicId,
        afterPublicId: recordScene.publicId,
    },
    {
        place: `「${searchSequence.summary}」の先頭`,
        parentPublicId: searchSequence.publicId,
        afterPublicId: null,
    },
];

const sceneGuide = 'シーンの動かす先を選んでください。';

export const MovingLine: Story = {
    args: {
        lines: threeTierLines,
        moving: { unit: 'line', publicId: arrivalLine.publicId },
    },
    play: async ({ args, canvasElement }) => {
        const { summary } = arrivalLine;
        const destinations = [mysteryLine, lightLine].map((line) => ({
            place: `「${line.summary}」の後ろ`,
            parentPublicId: null,
            afterPublicId: line.publicId,
        }));

        await expectChoosing(canvasElement, args, {
            guide: 'ラインの動かす先を選んでください。中のシークエンスとシーンも一緒に動きます。',
            summary,
            destinations,
        });
        await expectMoveHandlers(canvasElement, args, summary, destinations);
    },
};

/** 中が空のラインにも動かせる */
export const MovingSequence: Story = {
    args: {
        lines: threeTierLines,
        moving: { unit: 'sequence', publicId: entranceSequence.publicId },
    },
    play: async ({ args, canvasElement }) => {
        const { summary } = entranceSequence;
        const destinations: ExpectedDestination[] = [
            {
                place: `「${apprenticeSequence.summary}」の後ろ`,
                parentPublicId: arrivalLine.publicId,
                afterPublicId: apprenticeSequence.publicId,
            },
            {
                place: `「${mysteryLine.summary}」の先頭`,
                parentPublicId: mysteryLine.publicId,
                afterPublicId: null,
            },
            {
                place: `「${searchSequence.summary}」の後ろ`,
                parentPublicId: mysteryLine.publicId,
                afterPublicId: searchSequence.publicId,
            },
            {
                place: `「${lightLine.summary}」の先頭`,
                parentPublicId: lightLine.publicId,
                afterPublicId: null,
            },
        ];

        await expectChoosing(canvasElement, args, {
            guide: 'シークエンスの動かす先を選んでください。中のシーンも一緒に動きます。',
            summary,
            destinations,
        });
        await expectMoveHandlers(canvasElement, args, summary, destinations);
    },
};

/** 中が空のシークエンスにも動かせる */
export const MovingScene: Story = {
    args: {
        lines: threeTierLines,
        moving: { unit: 'scene', publicId: trainScene.publicId },
    },
    play: async ({ args, canvasElement }) => {
        const { summary } = trainScene;

        await expectChoosing(canvasElement, args, {
            guide: sceneGuide,
            summary,
            destinations: sceneDestinations,
        });
        await expectMoveHandlers(
            canvasElement,
            args,
            summary,
            sceneDestinations,
        );
    },
};

export const MoveProcessing: Story = {
    args: { ...MovingScene.args, lines: threeTierLines, moveProcessing: true },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);
        const { summary } = trainScene;

        await expectChoosing(canvasElement, args, {
            guide: sceneGuide,
            summary,
            destinations: sceneDestinations,
        });

        for (const button of canvas.getAllByRole('button', {
            name: /^ここへ動かす/,
        })) {
            await expect(button).toHaveAttribute('aria-disabled', 'true');
            await userEvent.click(button);
        }

        await expect(args.onMove).not.toHaveBeenCalled();

        for (const name of ['動かすのをやめる', moveButtonName(summary)]) {
            await expect(canvas.getByRole('button', { name })).toBeDisabled();
        }
    },
};

/** 動かす先が無いので、動かすボタンを出さない */
export const NothingToMove: Story = {
    args: {
        lines: [
            {
                ...arrivalLine,
                sequences: [{ ...entranceSequence, scenes: [trainScene] }],
            },
        ],
    },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(shownTree(canvasElement)).toEqual(
            expectedTree(args.lines),
        );
        await expect(
            canvas.queryByRole('button', { name: /を動かす$/ }),
        ).not.toBeInTheDocument();

        for (const name of [
            `「${arrivalLine.summary}」にシークエンスを追加`,
            `「${entranceSequence.summary}」にシーンを追加`,
        ]) {
            await expect(canvas.getByRole('button', { name })).toBeVisible();
        }
    },
};

export const WideScreen: Story = {
    args: Many.args,
    globals: { viewport: { value: 'wide' } },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);
        const scroller = canvas
            .getByRole('list', { name: 'ライン' })
            .closest<HTMLElement>('.overflow-x-auto');

        if (!scroller) {
            throw new Error('横にスクロールする領域が無い');
        }

        await expectStoryNavPosition(canvasElement);
        await expect(shownTree(canvasElement)).toEqual(
            expectedTree(args.lines),
        );
        await expectFullWidth(canvasElement, scroller);
        await expectReadableWidth(canvas.getByText(args.storyTitle));
        await expectNoPageOverflow(canvasElement);
    },
};
