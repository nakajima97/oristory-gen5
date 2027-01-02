import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import StructureShow from '@/pages/Structure/Show';
import { controlRouterVisits } from '@/test/helpers/inertia';
import {
    arrivalLine,
    arrivalScene,
    branchedLine,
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

async function openForm(
    user: User,
    { openButton, heading }: Pick<Target, 'openButton' | 'heading'>,
) {
    await user.click(screen.getByRole('button', { name: openButton }));
    await expectOpenDialogs([heading]);
}

// モーダルが重なっているときは、いちばん上のモーダルの外側を押す
async function clickOutside(user: User) {
    const overlay = [
        ...document.querySelectorAll('[data-slot="dialog-overlay"]'),
    ].at(-1);

    if (!overlay) {
        throw new Error('モーダルの外側が無い');
    }

    await user.click(overlay);
}

const closeWays = [
    {
        way: '「キャンセル」',
        close: (user: User, heading: string) =>
            user.click(button(heading, 'キャンセル')),
    },
    {
        way: '閉じるボタン',
        close: (user: User, heading: string) =>
            user.click(button(heading, 'Close')),
    },
    { way: 'Esc', close: (user: User) => user.keyboard('{Escape}') },
    { way: 'モーダルの外', close: clickOutside },
];

const stayWays = [
    {
        way: '「入力に戻る」',
        stay: (user: User) => user.click(button(discardHeading, '入力に戻る')),
    },
    {
        way: '閉じるボタン',
        stay: (user: User) => user.click(button(discardHeading, 'Close')),
    },
    { way: 'Esc', stay: (user: User) => user.keyboard('{Escape}') },
];

// 送信・確認の動きは追加先の親によらないので、単位ごとに 1 つだけで確かめる
const units = [targets[0], targets[1], targets[3]];

const unitsAndCloseWays = units.flatMap((unit) =>
    closeWays.map((closeWay) => ({ ...unit, ...closeWay })),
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
            expect(
                within(dialog(target.heading)).queryByRole('button', {
                    name: '削除',
                }),
            ).not.toBeInTheDocument();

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
                            presenceChangeCount: 0,
                            relationshipChangeCount: 0,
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

            for (const { close } of closeWays) {
                await close(user, heading);

                expect(openDialogHeadings()).toEqual([heading]);
            }

            expect(visits.sent()).toHaveLength(1);
        },
    );
});

describe('追加のモーダルの、未保存の入力があるときの確認', () => {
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

type EditTarget = {
    target: string;
    heading: string;
    openButton: string;
    saved: Values;
    ancestors: string | null;
    url: string;
    deleteHeading: string;
};

const editLine: EditTarget = {
    target: 'ライン',
    heading: 'ラインを編集',
    openButton: arrivalLine.summary,
    saved: { summary: arrivalLine.summary, detail: arrivalLine.detail },
    ancestors: null,
    url: `${storyPath}/lines/${arrivalLine.publicId}`,
    deleteHeading: 'ラインを削除しますか？',
};

const editSequence: EditTarget = {
    target: 'シークエンス',
    heading: 'シークエンスを編集',
    openButton: entranceSequence.summary,
    saved: {
        summary: entranceSequence.summary,
        detail: entranceSequence.detail,
    },
    ancestors: arrivalLine.summary,
    url: `${storyPath}/sequences/${entranceSequence.publicId}`,
    deleteHeading: 'シークエンスを削除しますか？',
};

const editScene: EditTarget = {
    target: 'シーン',
    heading: 'シーンを編集',
    openButton: arrivalScene.summary,
    saved: { summary: arrivalScene.summary, detail: arrivalScene.detail },
    ancestors: `${arrivalLine.summary} › ${entranceSequence.summary}`,
    url: `${storyPath}/scenes/${arrivalScene.publicId}`,
    deleteHeading: 'シーンを削除しますか？',
};

const edits = [editLine, editSequence, editScene];

const editsWithoutDetail: EditTarget[] = [
    {
        ...editLine,
        openButton: lightLine.summary,
        saved: { summary: lightLine.summary, detail: '' },
        url: `${storyPath}/lines/${lightLine.publicId}`,
    },
    {
        ...editSequence,
        openButton: searchSequence.summary,
        saved: { summary: searchSequence.summary, detail: '' },
        ancestors: mysteryLine.summary,
        url: `${storyPath}/sequences/${searchSequence.publicId}`,
    },
    {
        ...editScene,
        openButton: meetingScene.summary,
        saved: { summary: meetingScene.summary, detail: '' },
        url: `${storyPath}/scenes/${meetingScene.publicId}`,
    },
];

const editsAndCloseWays = edits.flatMap((edit) =>
    closeWays.map((closeWay) => ({ ...edit, ...closeWay })),
);

const editsAndFields = edits.flatMap((edit) =>
    fields.map((target) => ({ ...edit, ...target })),
);

function expectSavedValues({ heading, saved, ancestors }: EditTarget) {
    expectFields(heading, saved);

    if (ancestors === null) {
        expect(dialog(heading)).not.toHaveAccessibleDescription();
    } else {
        expect(dialog(heading)).toHaveAccessibleDescription(ancestors);
    }
}

function expectNoErrors(heading: string) {
    for (const { label } of fields) {
        expect(field(heading, label)).not.toHaveAttribute(
            'aria-invalid',
            'true',
        );
    }

    expect(screen.queryByText(summaryError)).not.toBeInTheDocument();
}

async function replaceAllFields(user: User, heading: string, values: Values) {
    for (const { label } of fields) {
        await user.clear(field(heading, label));
    }

    await typeIntoAllFields(user, heading, values);
}

async function openDeleteDialog(
    user: User,
    { heading, deleteHeading }: EditTarget,
) {
    await user.click(button(heading, '削除'));
    await expectOpenDialogs([heading, deleteHeading]);
}

describe('編集のモーダルを開く', () => {
    test.each([...edits, ...editsWithoutDetail])(
        '$target「$openButton」の概要を押すと、保存済みの値が入り、属する単位の概要が出る編集のモーダルだけが開く',
        async (edit) => {
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, edit);

            expectSavedValues(edit);
        },
    );

    test('別の単位を続けて開くと、押した単位の値に変わり、前の入力とエラーは残らない', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<StructureShow {...makeStructureShowProps()} />);

        for (const edit of [
            editScene,
            editsWithoutDetail[2],
            editSequence,
            editsWithoutDetail[1],
            editLine,
            editsWithoutDetail[0],
        ]) {
            const { heading } = edit;

            await openForm(user, edit);
            expectSavedValues(edit);
            expectNoErrors(heading);

            await replaceAllFields(user, heading, {
                summary: ' ',
                detail: '書きかけ',
            });
            await user.click(button(heading, '保存'));
            await visits.fail({ summary: summaryError });
            expect(screen.getByText(summaryError)).toBeVisible();

            await user.click(button(heading, 'キャンセル'));
            await user.click(button(discardHeading, '保存せずに閉じる'));
            await expectOpenDialogs([]);
        }
    });

    test.each(
        edits.map((edit, index) => ({ ...edit, addition: units[index] })),
    )(
        '$target の編集のモーダルを閉じてから追加のモーダルを開くと、欄は空で、前の入力とエラーは残らない',
        async ({ addition, ...edit }) => {
            const { heading } = edit;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, edit);
            await replaceAllFields(user, heading, {
                summary: ' ',
                detail: '書きかけ',
            });
            await user.click(button(heading, '保存'));
            await visits.fail({ summary: summaryError });
            await user.click(button(heading, 'キャンセル'));
            await user.click(button(discardHeading, '保存せずに閉じる'));
            await expectOpenDialogs([]);
            await openForm(user, addition);

            expectFields(addition.heading, emptyValues);
            expectNoErrors(addition.heading);
        },
    );
});

describe('編集のモーダルの送信', () => {
    test.each([...edits, ...editsWithoutDetail])(
        '$target「$openButton」は、入力した値が空白を削らずにそのまま、その単位の URL へ PUT で送られる',
        async (edit) => {
            const { heading, url } = edit;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, edit);
            await replaceAllFields(user, heading, {
                summary: '　 霧の夜 ',
                detail: ' 一行目{Enter}{Enter}三行目　',
            });
            await user.click(button(heading, '保存'));

            expect(visits.sent()).toEqual([
                {
                    url,
                    method: 'put',
                    data: {
                        summary: '　 霧の夜 ',
                        detail: ' 一行目\n\n三行目　',
                    },
                },
            ]);
        },
    );

    test.each(edits)(
        '$target の「概要」で Enter を押すと 1 回送信される',
        async (edit) => {
            const { heading, saved, url } = edit;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, edit);
            await user.type(field(heading, '概要'), 'と霧{Enter}');

            expect(visits.sent()).toEqual([
                {
                    url,
                    method: 'put',
                    data: { ...saved, summary: `${saved.summary}と霧` },
                },
            ]);
        },
    );

    test.each(edits)(
        '$target の「詳細」で Enter を押すと改行が入り、送信されない',
        async (edit) => {
            const { heading, saved } = edit;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, edit);
            await user.type(field(heading, '詳細'), '{Enter}続き');

            expect(field(heading, '詳細')).toHaveValue(`${saved.detail}\n続き`);
            expect(visits.sent()).toHaveLength(0);
        },
    );

    const updated: Values = { summary: '霧の夜', detail: '書き直した詳細' };
    const updatedLines = [
        {
            ...editLine,
            lines: [{ ...arrivalLine, ...updated }, mysteryLine, lightLine],
        },
        {
            ...editSequence,
            lines: [
                {
                    ...arrivalLine,
                    sequences: [{ ...entranceSequence, ...updated }],
                },
                mysteryLine,
                lightLine,
            ],
        },
        {
            ...editScene,
            lines: [
                {
                    ...arrivalLine,
                    sequences: [
                        {
                            ...entranceSequence,
                            scenes: [
                                { ...arrivalScene, ...updated },
                                meetingScene,
                            ],
                        },
                    ],
                },
                mysteryLine,
                lightLine,
            ],
        },
    ];

    test.each(updatedLines)(
        '$target の保存に成功すると、モーダルが閉じて構成に戻り、未保存の確認は出ず、開き直すと保存した値になる',
        async ({ lines, ...edit }) => {
            const { heading } = edit;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            const { rerender } = render(
                <StructureShow {...makeStructureShowProps()} />,
            );

            await openForm(user, edit);
            await replaceAllFields(user, heading, updated);
            await user.click(button(heading, '保存'));
            // Inertia は、新しい props を渡してから onSuccess を呼ぶ
            rerender(<StructureShow {...makeStructureShowProps(lines)} />);
            await visits.succeed();

            await expectOpenDialogs([]);

            await openForm(user, { heading, openButton: updated.summary });
            expectFields(heading, updated);

            await user.click(button(heading, 'キャンセル'));
            await expectOpenDialogs([]);
        },
    );

    test.each(editsAndFields)(
        '$target の保存でサーバーが「$label」のエラーを返すと、モーダルは開いたままで、その欄にメッセージが付き、入力した値が残る',
        async ({ key, label, error, ...edit }) => {
            const { heading } = edit;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);
            const values = { summary: ' 霧の夜 ', detail: ' 書いた詳細 ' };

            await openForm(user, edit);
            await replaceAllFields(user, heading, values);
            await user.click(button(heading, '保存'));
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

    test.each(edits)(
        '$target の保存の送信中は、重ねて押しても送信は 1 回だけで、どの操作でもモーダルは閉じない',
        async (edit) => {
            const { heading } = edit;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, edit);
            await user.type(field(heading, '概要'), 'と霧');
            await user.click(button(heading, '保存'));
            await user.click(button(heading, '保存'));
            await user.type(field(heading, '概要'), '{Enter}');

            for (const { close } of closeWays) {
                await close(user, heading);

                expect(openDialogHeadings()).toEqual([heading]);
            }

            expect(visits.sent()).toHaveLength(1);
        },
    );
});

describe('編集のモーダルの、未保存の入力があるときの確認', () => {
    test.each(editsAndCloseWays)(
        '$target の編集で未保存の入力があるまま $way を押すと、閉じずに確認が出る',
        async ({ close, ...edit }) => {
            const { heading } = edit;
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, edit);
            await user.type(field(heading, '概要'), '書きかけ');
            await close(user, heading);

            await expectOpenDialogs([heading, discardHeading]);
        },
    );

    const changes = [
        {
            change: '書き足した',
            edit: (user: User, element: HTMLElement) =>
                user.type(element, '書きかけ'),
        },
        {
            change: '末尾に空白を足した',
            edit: (user: User, element: HTMLElement) => user.type(element, ' '),
        },
        {
            change: '空にした',
            edit: (user: User, element: HTMLElement) => user.clear(element),
        },
    ];

    test.each(
        editsAndFields.flatMap((editAndField) =>
            changes.map(({ change, edit }) => ({
                ...editAndField,
                change,
                edit,
            })),
        ),
    )(
        '$target の編集で「$label」だけを$changeときも、確認が出る',
        async ({ label, edit, ...target }) => {
            const { heading } = target;
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, target);
            await edit(user, field(heading, label));
            await user.click(button(heading, 'キャンセル'));

            await expectOpenDialogs([heading, discardHeading]);
        },
    );

    test.each(editsAndCloseWays)(
        '$target の編集で何も変えずに $way を押すと、確認は出ずに閉じる',
        async ({ close, ...edit }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, edit);
            await close(user, edit.heading);

            await expectOpenDialogs([]);
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test.each([...edits, ...editsWithoutDetail])(
        '$target「$openButton」の編集で、打ってから元の値に戻したら、確認は出ずに閉じる',
        async (edit) => {
            const { heading, saved } = edit;
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, edit);
            await typeIntoAllFields(user, heading, {
                summary: 'あ{Backspace}',
                detail: 'あ{Backspace}',
            });
            expectFields(heading, saved);
            await user.click(button(heading, 'キャンセル'));

            await expectOpenDialogs([]);
        },
    );

    test.each(
        edits.flatMap((edit) =>
            stayWays.map((stayWay) => ({ ...edit, ...stayWay })),
        ),
    )(
        '確認を $way で閉じると、$target の編集のモーダルに戻り、入力した値が残る',
        async ({ stay, ...edit }) => {
            const { heading } = edit;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);
            const values = { summary: '途中の概要', detail: '途中の詳細' };

            await openForm(user, edit);
            await replaceAllFields(user, heading, values);
            await user.click(button(heading, 'キャンセル'));
            await expectOpenDialogs([heading, discardHeading]);
            await stay(user);

            await expectOpenDialogs([heading]);
            expectFields(heading, values);
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test.each(edits)(
        '「保存せずに閉じる」を押すと、確認も $target の編集のモーダルも閉じ、何も送信されず、開き直すと保存済みの値になる',
        async (edit) => {
            const { heading } = edit;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, edit);
            await replaceAllFields(user, heading, {
                summary: '途中の概要',
                detail: '途中の詳細',
            });
            await user.click(button(heading, 'キャンセル'));
            await user.click(button(discardHeading, '保存せずに閉じる'));

            await expectOpenDialogs([]);
            expect(visits.sent()).toHaveLength(0);

            await openForm(user, edit);
            expectSavedValues(edit);
        },
    );
});

describe('単位の削除', () => {
    const [firstBranch, emptyBranch] = branchedLine.sequences;

    test.each([
        {
            ...editLine,
            inside: '中にあるシークエンス1件とシーン2件も削除されます。',
        },
        {
            ...editLine,
            openButton: branchedLine.summary,
            inside: '中にあるシークエンス3件とシーン3件も削除されます。',
        },
        {
            ...editLine,
            openButton: mysteryLine.summary,
            inside: '中にあるシークエンス1件も削除されます。',
        },
        { ...editLine, openButton: lightLine.summary, inside: '' },
        { ...editSequence, inside: '中にあるシーン2件も削除されます。' },
        {
            ...editSequence,
            openButton: firstBranch.summary,
            inside: '中にあるシーン2件も削除されます。',
        },
        { ...editSequence, openButton: emptyBranch.summary, inside: '' },
        { ...editScene, inside: '' },
    ])(
        '$target「$openButton」の編集で「削除」を押すと、保存済みの概要と中の件数「$inside」が出る確認が開き、まだ何も送信されない',
        async ({ inside, ...edit }) => {
            const { heading, openButton, deleteHeading } = edit;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(
                <StructureShow
                    {...makeStructureShowProps([
                        arrivalLine,
                        mysteryLine,
                        lightLine,
                        branchedLine,
                    ])}
                />,
            );

            await openForm(user, edit);
            await user.type(field(heading, '概要'), '書きかけ');
            await openDeleteDialog(user, edit);

            expect(dialog(deleteHeading)).toHaveAccessibleDescription(
                `「${openButton}」を削除します。${inside}削除すると元に戻せません。`,
            );
            expect(visits.sent()).toHaveLength(0);
        },
    );

    const countedScene = {
        ...arrivalScene,
        presenceChangeCount: 4,
        relationshipChangeCount: 32,
    };
    const countedSequence = {
        ...entranceSequence,
        presenceChangeCount: 2,
        relationshipChangeCount: 64,
        scenes: [
            countedScene,
            {
                ...meetingScene,
                presenceChangeCount: 8,
                relationshipChangeCount: 128,
            },
        ],
    };
    const countedLine = {
        ...arrivalLine,
        presenceChangeCount: 1,
        relationshipChangeCount: 256,
        sequences: [
            countedSequence,
            {
                ...emptyBranch,
                presenceChangeCount: 16,
                relationshipChangeCount: 512,
            },
        ],
    };

    test.each([
        {
            ...editLine,
            inside: '中にあるシークエンス2件とシーン2件も削除されます。相関図に記録した登場・退場31件と関係の変化992件も消えます。',
        },
        {
            ...editSequence,
            inside: '中にあるシーン2件も削除されます。相関図に記録した登場・退場14件と関係の変化224件も消えます。',
        },
        {
            ...editScene,
            inside: '相関図に記録した登場・退場4件と関係の変化32件も消えます。',
        },
        {
            ...editLine,
            openButton: mysteryLine.summary,
            inside: '中にあるシークエンス1件も削除されます。相関図に記録した登場・退場3件も消えます。',
        },
        {
            ...editLine,
            openButton: branchedLine.summary,
            inside: '中にあるシークエンス3件とシーン3件も削除されます。相関図に記録した関係の変化7件も消えます。',
        },
        { ...editLine, openButton: lightLine.summary, inside: '' },
    ])(
        '$target「$openButton」の削除の確認に、その単位と中の単位すべての登場・退場と関係の変化それぞれの件数の合計「$inside」が出る',
        async ({ inside, ...edit }) => {
            const { openButton, deleteHeading } = edit;
            const user = userEvent.setup();
            render(
                <StructureShow
                    {...makeStructureShowProps([
                        countedLine,
                        {
                            ...mysteryLine,
                            sequences: [
                                { ...searchSequence, presenceChangeCount: 3 },
                            ],
                        },
                        { ...branchedLine, relationshipChangeCount: 7 },
                        lightLine,
                    ])}
                />,
            );

            await openForm(user, edit);
            await openDeleteDialog(user, edit);

            expect(dialog(deleteHeading)).toHaveAccessibleDescription(
                `「${openButton}」を削除します。${inside}削除すると元に戻せません。`,
            );
        },
    );

    // 確認の外を押したときの動きは、合意した振る舞いに無い
    const cancelWays = closeWays.filter(({ close }) => close !== clickOutside);

    test.each(
        edits.flatMap((edit) =>
            cancelWays.map((cancelWay) => ({ ...edit, ...cancelWay })),
        ),
    )(
        '$target の削除の確認を $way で閉じると、編集のモーダルに戻り、入力した値が残る',
        async ({ close, ...edit }) => {
            const { heading, deleteHeading } = edit;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);
            const values = { summary: '途中の概要', detail: '途中の詳細' };

            await openForm(user, edit);
            await replaceAllFields(user, heading, values);
            await openDeleteDialog(user, edit);
            await close(user, deleteHeading);

            await expectOpenDialogs([heading]);
            expectFields(heading, values);
            expect(visits.sent()).toHaveLength(0);
        },
    );

    const linesAfterDelete = [
        { ...editLine, lines: [mysteryLine, lightLine] },
        {
            ...editSequence,
            lines: [{ ...arrivalLine, sequences: [] }, mysteryLine, lightLine],
        },
        {
            ...editScene,
            lines: [
                {
                    ...arrivalLine,
                    sequences: [
                        { ...entranceSequence, scenes: [meetingScene] },
                    ],
                },
                mysteryLine,
                lightLine,
            ],
        },
    ];

    test.each(
        linesAfterDelete.flatMap((edit) => [
            { ...edit, state: '何も変えずに', text: '' },
            { ...edit, state: '未保存の入力があるまま', text: '書きかけ' },
        ]),
    )(
        '$target を$state「削除する」を押すと、その単位の URL へ DELETE が送られ、成功すると未保存の確認は出ずにすべて閉じる',
        async ({ lines, text, ...edit }) => {
            const { heading, openButton, deleteHeading, url } = edit;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            const { rerender } = render(
                <StructureShow {...makeStructureShowProps()} />,
            );

            await openForm(user, edit);

            if (text !== '') {
                await user.type(field(heading, '概要'), text);
            }

            await openDeleteDialog(user, edit);
            await user.click(button(deleteHeading, '削除する'));

            expect(
                visits.sent().map((visit) => [visit.method, visit.url]),
            ).toEqual([['delete', url]]);

            // Inertia は、新しい props を渡してから onSuccess を呼ぶ
            rerender(<StructureShow {...makeStructureShowProps(lines)} />);
            await visits.succeed();

            await expectOpenDialogs([]);
            expect(
                screen.queryByRole('button', { name: openButton }),
            ).not.toBeInTheDocument();
        },
    );

    test.each(edits)(
        '$target の削除の送信中は、重ねて押しても送信は 1 回だけで、どの操作でも確認は閉じない',
        async (edit) => {
            const { heading, deleteHeading } = edit;
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps()} />);

            await openForm(user, edit);
            await openDeleteDialog(user, edit);
            await user.click(button(deleteHeading, '削除する'));
            await user.click(button(deleteHeading, '削除する'));

            for (const { close } of closeWays) {
                await close(user, deleteHeading);

                expect(openDialogHeadings().toSorted()).toEqual(
                    [heading, deleteHeading].toSorted(),
                );
            }

            expect(visits.sent()).toHaveLength(1);
        },
    );
});
