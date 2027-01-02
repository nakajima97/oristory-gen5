import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { StructurePage } from '.';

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
    },
} satisfies Meta<typeof StructurePage>;

export default meta;

type Story = StoryObj<typeof meta>;

type Lines = App.Data.Structure.LineData[];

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

/** ページ全体は横にはみ出さない */
async function expectNoPageOverflow(canvasElement: HTMLElement) {
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
        canvasElement.clientWidth,
    );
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

export const Default: Story = {
    args: {
        lines: [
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
        ],
    },
    play: async ({ args, canvasElement }) => {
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

                // 単位全体に広がる概要のボタンより、追加のボタンが手前にある
                button.scrollIntoView({ block: 'center', inline: 'center' });
                const { left, top, width, height } =
                    button.getBoundingClientRect();
                await expect(
                    button.contains(
                        document.elementFromPoint(
                            left + width / 2,
                            top + height / 2,
                        ),
                    ),
                ).toBe(true);

                await userEvent.click(button);
                await expect(onAdd).toHaveBeenCalledTimes(i + 1);
                await expect(onAdd).toHaveBeenLastCalledWith(publicId);
            }
        }

        await userEvent.click(unitButton('ラインを追加'));
        await expect(args.onAddLine).toHaveBeenCalledTimes(1);
        await expect(args.onSelectLine).toHaveBeenCalledTimes(
            args.lines.length,
        );
        await expect(args.onSelectSequence).toHaveBeenCalledTimes(
            sequences.length,
        );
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
