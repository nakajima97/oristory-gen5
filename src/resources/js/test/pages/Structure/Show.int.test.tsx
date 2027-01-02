import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import StructureShow from '@/pages/Structure/Show';
import { controlRouterVisits } from '@/test/helpers/inertia';
import {
    arrivalLine,
    arrivalScene,
    entranceSequence,
    lightLine,
    makeEmptyStructureShowProps,
    makeStructureShowProps,
    meetingScene,
    mysteryLine,
    searchSequence,
} from '@/test/helpers/structures';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return {
        ...actual,
        Head: ({ title }: { title?: string }) => (
            <div data-testid="head-title">{title}</div>
        ),
    };
});

afterEach(() => {
    vi.restoreAllMocks();
});

type User = ReturnType<typeof userEvent.setup>;

type Values = { summary: string; detail: string };

const storyPath = '/stories/q7RkZ2mWc9TbX4LpVn8Ys';
const structurePath = `${storyPath}/structure`;
const summaryError = '概要を入力してください';
const discardHeading = '保存していない入力があります';

const emptyValues: Values = { summary: '', detail: '' };

const fields = [
    {
        key: 'summary',
        label: '概要',
        error: '概要は255文字以内で入力してください',
    },
    {
        key: 'detail',
        label: '詳細',
        error: '詳細は10,000文字以内で入力してください',
    },
] as const;

type FieldLabel = (typeof fields)[number]['label'];

const targets = [
    {
        target: 'ライン',
        heading: 'ラインを追加',
        openButton: 'ラインを追加',
        parentSummary: null,
        url: `${storyPath}/lines`,
    },
    {
        target: 'シークエンスのあるラインへのシークエンス',
        heading: 'シークエンスを追加',
        openButton: `「${arrivalLine.summary}」にシークエンスを追加`,
        parentSummary: arrivalLine.summary,
        url: `${storyPath}/lines/${arrivalLine.publicId}/sequences`,
    },
    {
        target: 'シークエンスの無いラインへのシークエンス',
        heading: 'シークエンスを追加',
        openButton: `「${lightLine.summary}」にシークエンスを追加`,
        parentSummary: lightLine.summary,
        url: `${storyPath}/lines/${lightLine.publicId}/sequences`,
    },
    {
        target: 'シーンのあるシークエンスへのシーン',
        heading: 'シーンを追加',
        openButton: `「${entranceSequence.summary}」にシーンを追加`,
        parentSummary: entranceSequence.summary,
        url: `${storyPath}/sequences/${entranceSequence.publicId}/scenes`,
    },
    {
        target: 'シーンの無いシークエンスへのシーン',
        heading: 'シーンを追加',
        openButton: `「${searchSequence.summary}」にシーンを追加`,
        parentSummary: searchSequence.summary,
        url: `${storyPath}/sequences/${searchSequence.publicId}/scenes`,
    },
];

type Target = (typeof targets)[number];

function dialog(heading: string) {
    return screen.getByRole('dialog', { name: heading });
}

function field(heading: string, label: FieldLabel) {
    return within(dialog(heading)).getByRole('textbox', { name: label });
}

function button(heading: string, name: string) {
    return within(dialog(heading)).getByRole('button', { name });
}

function expectFields(heading: string, values: Values) {
    for (const { key, label } of fields) {
        expect(field(heading, label)).toHaveValue(values[key]);
    }
}

async function typeIntoAllFields(user: User, heading: string, values: Values) {
    for (const { key, label } of fields) {
        await user.type(field(heading, label), values[key]);
    }
}

// 確認が重なっている間、下のモーダルは支援技術から隠れるので、隠れたものも含めて探す
function openDialogHeadings() {
    return screen
        .queryAllByRole('dialog', { hidden: true })
        .map(
            (element) =>
                within(element).getByRole('heading', { hidden: true })
                    .textContent,
        );
}

async function expectOpenDialogs(headings: string[]) {
    await waitFor(() =>
        expect(openDialogHeadings().toSorted()).toEqual(headings.toSorted()),
    );
}

async function openForm(user: User, { openButton, heading }: Target) {
    await user.click(screen.getByRole('button', { name: openButton }));
    await expectOpenDialogs([heading]);
}

async function clickOutside(user: User) {
    const overlay = document.querySelector('[data-slot="dialog-overlay"]');

    if (!overlay) {
        throw new Error('モーダルの外側が無い');
    }

    await user.click(overlay);
}

const commonCloseWays = [
    {
        way: '閉じるボタン',
        close: (user: User, heading: string) =>
            user.click(button(heading, 'Close')),
    },
    { way: 'Esc', close: (user: User) => user.keyboard('{Escape}') },
    { way: 'モーダルの外', close: clickOutside },
];

const formCloseWays = [
    {
        way: '「キャンセル」',
        close: (user: User, heading: string) =>
            user.click(button(heading, 'キャンセル')),
    },
    ...commonCloseWays,
];

const detailCloseWays = [
    {
        way: '「閉じる」',
        close: (user: User, heading: string) =>
            user.click(button(heading, '閉じる')),
    },
    ...commonCloseWays,
];

// 送信・確認の動きは追加先の親によらないので、単位ごとに 1 つだけで確かめる
const units = [targets[0], targets[1], targets[3]];

const unitsAndCloseWays = units.flatMap((unit) =>
    formCloseWays.map((closeWay) => ({ ...unit, ...closeWay })),
);

const unitsAndFields = units.flatMap((unit) =>
    fields.map((target) => ({ ...unit, ...target })),
);

describe('構成のページの表示', () => {
    test('タブのタイトルに「構成 - 星降る街の記録」が渡される', () => {
        render(<StructureShow {...makeStructureShowProps()} />);

        expect(screen.getByTestId('head-title').textContent).toBe(
            '構成 - 星降る街の記録',
        );
    });

    test('「作品一覧に戻る」の行き先は /stories', () => {
        render(<StructureShow {...makeStructureShowProps()} />);

        expect(
            screen.getByRole('link', { name: '作品一覧に戻る' }),
        ).toHaveAttribute('href', '/stories');
    });

    test('作品内ナビに「構成」があり、「構成」だけが今いるページになる', () => {
        render(<StructureShow {...makeStructureShowProps()} />);

        const links = within(
            screen.getByRole('navigation', { name: '作品内ナビ' }),
        ).getAllByRole('link');

        expect(
            links
                .filter((link) => link.hasAttribute('aria-current'))
                .map((link) => ({
                    label: link.textContent,
                    href: link.getAttribute('href'),
                    current: link.getAttribute('aria-current'),
                })),
        ).toEqual([{ label: '構成', href: structurePath, current: 'page' }]);
    });
});

describe('追加のモーダルを開く', () => {
    test('ラインが 0 件でも、「ラインを追加」を押すと空の欄のモーダルが開く', async () => {
        const user = userEvent.setup();
        render(<StructureShow {...makeEmptyStructureShowProps()} />);

        await openForm(user, targets[0]);

        expectFields('ラインを追加', emptyValues);
    });

    test.each(targets)(
        '$target の追加のボタンを押すと、空の欄のモーダルが開き、追加先の親の概要が出る',
        async (target) => {
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, target);

            expectFields(target.heading, emptyValues);

            if (target.parentSummary !== null) {
                expect(dialog(target.heading)).toHaveAccessibleDescription(
                    expect.stringContaining(`「${target.parentSummary}」`),
                );
            }
        },
    );

    test.each(units)(
        '$target の追加のモーダルは、閉じてから開き直しても空で、前の入力もエラーも残らない',
        async (target) => {
            const { heading } = target;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, target);
            await typeIntoAllFields(user, heading, {
                summary: ' ',
                detail: '書いた詳細',
            });
            await user.click(button(heading, '追加'));
            await visits.fail({ summary: summaryError });

            expect(screen.getByText(summaryError)).toBeVisible();

            await user.click(button(heading, 'キャンセル'));
            await user.click(button(discardHeading, '保存せずに閉じる'));
            await expectOpenDialogs([]);
            await openForm(user, target);

            expectFields(heading, emptyValues);
            expect(field(heading, '概要')).not.toHaveAttribute(
                'aria-invalid',
                'true',
            );
            expect(screen.queryByText(summaryError)).not.toBeInTheDocument();
        },
    );
});

describe('追加のモーダルの送信', () => {
    test.each(targets)(
        '$target は、入力した値が空白を削らずにそのまま、押した親の URL へ POST で送られる',
        async (target) => {
            const { heading, url } = target;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, target);
            await typeIntoAllFields(user, heading, {
                summary: '　 霧の夜 ',
                detail: ' 一行目{Enter}{Enter}三行目　',
            });
            await user.click(button(heading, '追加'));

            expect(visits.sent()).toEqual([
                {
                    url,
                    method: 'post',
                    data: {
                        summary: '　 霧の夜 ',
                        detail: ' 一行目\n\n三行目　',
                    },
                },
            ]);
        },
    );

    test.each(units)(
        '$target の「概要」で Enter を押すと 1 回送信される',
        async (target) => {
            const { heading, url } = target;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, target);
            await user.type(field(heading, '概要'), '霧の夜{Enter}');

            expect(visits.sent()).toEqual([
                {
                    url,
                    method: 'post',
                    data: { summary: '霧の夜', detail: '' },
                },
            ]);
        },
    );

    test.each(units)(
        '$target の「詳細」で Enter を押すと改行が入り、送信されない',
        async (target) => {
            const { heading } = target;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, target);
            await user.type(field(heading, '詳細'), '一行目{Enter}二行目');

            expect(field(heading, '詳細')).toHaveValue('一行目\n二行目');
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test.each(units)(
        '$target の追加に成功すると、モーダルが閉じて構成に戻り、未保存の確認は出ず、開き直すと空になる',
        async (target) => {
            const { heading } = target;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            const { rerender } = render(
                <StructureShow {...makeStructureShowProps()} />,
            );

            await openForm(user, target);
            await typeIntoAllFields(user, heading, {
                summary: '霧の夜',
                detail: '書いた詳細',
            });
            await user.click(button(heading, '追加'));
            // Inertia は、新しい props を渡してから onSuccess を呼ぶ
            rerender(
                <StructureShow
                    {...makeStructureShowProps([
                        arrivalLine,
                        mysteryLine,
                        lightLine,
                        {
                            publicId: 'L1sLb5YwK8vMd3XqTf6Rz',
                            summary: '霧の夜',
                            detail: '書いた詳細',
                            sequences: [],
                        },
                    ])}
                />,
            );
            await visits.succeed();

            await expectOpenDialogs([]);
            expect(
                screen.getByRole('button', { name: '霧の夜' }),
            ).toBeVisible();

            await openForm(user, target);

            expectFields(heading, emptyValues);
        },
    );

    test.each(unitsAndFields)(
        '$target の追加でサーバーが「$label」のエラーを返すと、モーダルは開いたままで、その欄にメッセージが付き、入力した値が残る',
        async ({ key, label, error, ...target }) => {
            const { heading } = target;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);
            const values = { summary: ' 霧の夜 ', detail: ' 書いた詳細 ' };

            await openForm(user, target);
            await typeIntoAllFields(user, heading, values);
            await user.click(button(heading, '追加'));
            await visits.fail({ [key]: error });

            await expectOpenDialogs([heading]);
            expect(screen.getByText(error)).toBeVisible();
            expect(field(heading, label)).toHaveAttribute(
                'aria-invalid',
                'true',
            );
            expect(field(heading, label)).toHaveAccessibleDescription(error);

            for (const other of fields.filter((f) => f.key !== key)) {
                expect(field(heading, other.label)).not.toHaveAttribute(
                    'aria-invalid',
                    'true',
                );
            }

            expectFields(heading, values);
        },
    );

    test.each(units)(
        '$target の送信中は、重ねて押しても送信は 1 回だけで、どの操作でもモーダルは閉じない',
        async (target) => {
            const { heading } = target;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, target);
            await user.type(field(heading, '概要'), '霧の夜');
            await user.click(button(heading, '追加'));
            await user.click(button(heading, '追加'));
            await user.type(field(heading, '概要'), '{Enter}');

            for (const { close } of formCloseWays) {
                await close(user, heading);

                expect(openDialogHeadings()).toEqual([heading]);
            }

            expect(visits.sent()).toHaveLength(1);
        },
    );
});

describe('未保存の入力があるときの確認', () => {
    test.each(unitsAndCloseWays)(
        '$target の追加で未保存の入力があるまま $way を押すと、閉じずに確認が出る',
        async ({ close, ...target }) => {
            const { heading } = target;
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, target);
            await user.type(field(heading, '概要'), '書きかけ');
            await close(user, heading);

            await expectOpenDialogs([heading, discardHeading]);
        },
    );

    test.each(
        unitsAndFields.flatMap((unitAndField) =>
            ['書きかけ', ' ', '　'].map((text) => ({ ...unitAndField, text })),
        ),
    )(
        '$target の追加で「$label」だけに "$text" を入力したときも、確認が出る',
        async ({ label, text, ...target }) => {
            const { heading } = target;
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, target);
            await user.type(field(heading, label), text);
            await user.click(button(heading, 'キャンセル'));

            await expectOpenDialogs([heading, discardHeading]);
        },
    );

    test.each(unitsAndCloseWays)(
        '$target の追加で何も入力せずに $way を押すと、確認は出ずに閉じる',
        async ({ close, ...target }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, target);
            await close(user, target.heading);

            await expectOpenDialogs([]);
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test.each(units)(
        '$target の追加で、入力してから空に戻したら、確認は出ずに閉じる',
        async (target) => {
            const { heading } = target;
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, target);
            await typeIntoAllFields(user, heading, {
                summary: 'あ{Backspace}',
                detail: 'あ{Backspace}',
            });
            expectFields(heading, emptyValues);
            await user.click(button(heading, 'キャンセル'));

            await expectOpenDialogs([]);
        },
    );

    const stayWays = [
        {
            way: '「入力に戻る」',
            stay: (user: User) =>
                user.click(button(discardHeading, '入力に戻る')),
        },
        {
            way: '閉じるボタン',
            stay: (user: User) => user.click(button(discardHeading, 'Close')),
        },
        { way: 'Esc', stay: (user: User) => user.keyboard('{Escape}') },
    ];

    test.each(
        units.flatMap((unit) =>
            stayWays.map((stayWay) => ({ ...unit, ...stayWay })),
        ),
    )(
        '確認を $way で閉じると、$target の追加のモーダルに戻り、入力した値が残る',
        async ({ stay, ...target }) => {
            const { heading } = target;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);
            const values = { summary: '途中の概要', detail: '途中の詳細' };

            await openForm(user, target);
            await typeIntoAllFields(user, heading, values);
            await user.click(button(heading, 'キャンセル'));
            await expectOpenDialogs([heading, discardHeading]);
            await stay(user);

            await expectOpenDialogs([heading]);
            expectFields(heading, values);
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test.each(units)(
        '「保存せずに閉じる」を押すと、確認も $target の追加のモーダルも閉じ、何も送信されない',
        async (target) => {
            const { heading } = target;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, target);
            await typeIntoAllFields(user, heading, {
                summary: '途中の概要',
                detail: '途中の詳細',
            });
            await user.click(button(heading, 'キャンセル'));
            await user.click(button(discardHeading, '保存せずに閉じる'));

            await expectOpenDialogs([]);
            expect(visits.sent()).toHaveLength(0);
        },
    );
});

describe('単位の詳細', () => {
    const details = [
        { ...arrivalLine, unit: 'ライン', ancestors: [] },
        {
            ...entranceSequence,
            unit: 'シークエンス',
            ancestors: [arrivalLine.summary],
        },
        {
            ...arrivalScene,
            unit: 'シーン',
            ancestors: [arrivalLine.summary, entranceSequence.summary],
        },
    ];

    test.each(details)(
        '$unit の概要を押すと、概要と詳細の全文、属する単位の概要が出る閲覧だけのモーダルが開く',
        async ({ unit, summary, detail, ancestors }) => {
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await user.click(screen.getByRole('button', { name: summary }));
            await expectOpenDialogs([summary]);

            expect(dialog(summary)).toHaveAccessibleDescription(
                [...ancestors, unit].join(' › '),
            );
            expect(
                within(dialog(summary)).getByText(
                    (_, element) => element?.textContent === detail,
                ),
            ).toBeVisible();
            expect(
                within(dialog(summary)).queryByRole('textbox'),
            ).not.toBeInTheDocument();
        },
    );

    test('別の単位を続けて開くと、押した単位の内容に変わる', async () => {
        const user = userEvent.setup();
        render(<StructureShow {...makeStructureShowProps()} />);

        for (const { unit, summary, ancestors } of [
            details[2],
            {
                ...meetingScene,
                unit: 'シーン',
                ancestors: [arrivalLine.summary, entranceSequence.summary],
            },
            {
                ...searchSequence,
                unit: 'シークエンス',
                ancestors: [mysteryLine.summary],
            },
            { ...lightLine, unit: 'ライン', ancestors: [] },
        ]) {
            await user.click(screen.getByRole('button', { name: summary }));
            await expectOpenDialogs([summary]);

            expect(dialog(summary)).toHaveAccessibleDescription(
                [...ancestors, unit].join(' › '),
            );

            await user.click(button(summary, '閉じる'));
            await expectOpenDialogs([]);
        }
    });

    test.each(
        details.flatMap((detail) =>
            detailCloseWays.map((closeWay) => ({ ...detail, ...closeWay })),
        ),
    )(
        '$unit の詳細のモーダルは、$way を押すと閉じ、何も送信されない',
        async ({ summary, close }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await user.click(screen.getByRole('button', { name: summary }));
            await expectOpenDialogs([summary]);
            await close(user, summary);

            await expectOpenDialogs([]);
            expect(visits.sent()).toHaveLength(0);
        },
    );
});
