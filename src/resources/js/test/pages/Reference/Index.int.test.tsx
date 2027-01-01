import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import ReferenceIndex from '@/pages/Reference/Index';
import { controlRouterVisits } from '@/test/helpers/inertia';
import {
    lighthouseRecord,
    makeEmptyReferenceIndexProps,
    makeReferenceIndexProps,
    towerPhotos,
} from '@/test/helpers/references';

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

type Values = { title: string; author: string; source: string; memo: string };

const referencesPath = '/stories/q7RkZ2mWc9TbX4LpVn8Ys/references';
const titleError = 'タイトルを入力してください';

const createHeading = '参考文献を追加';
const detailHeading = '参考文献の詳細';
const discardHeading = '保存していない入力があります';
const deleteHeading = '参考文献を削除しますか？';

const emptyValues: Values = { title: '', author: '', source: '', memo: '' };

const savedValues: Values = {
    title: lighthouseRecord.title,
    author: lighthouseRecord.author,
    source: lighthouseRecord.source,
    memo: lighthouseRecord.memo,
};

const fields = [
    {
        key: 'title',
        label: 'タイトル',
        error: 'タイトルは255文字以内で入力してください',
    },
    {
        key: 'author',
        label: '著者',
        error: '著者は255文字以内で入力してください',
    },
    {
        key: 'source',
        label: '出典',
        error: '出典は2,000文字以内で入力してください',
    },
    {
        key: 'memo',
        label: 'メモ',
        error: 'メモは10,000文字以内で入力してください',
    },
] as const;

type FieldLabel = (typeof fields)[number]['label'];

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

async function appendToAllFields(user: User, heading: string, text: string) {
    for (const { label } of fields) {
        await user.type(field(heading, label), text);
    }
}

function appended(values: Values, text: string): Values {
    return {
        title: values.title + text,
        author: values.author + text,
        source: values.source + text,
        memo: values.memo + text,
    };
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

async function openCreate(user: User) {
    await user.click(screen.getByRole('button', { name: createHeading }));
    await expectOpenDialogs([createHeading]);
}

async function openDetail(user: User, title: string) {
    await user.click(screen.getByRole('button', { name: title }));
    await expectOpenDialogs([detailHeading]);
}

const modals = [
    {
        modal: '追加',
        heading: createHeading,
        submit: '追加',
        open: openCreate,
        saved: emptyValues,
        request: { url: referencesPath, method: 'post' },
    },
    {
        modal: '詳細',
        heading: detailHeading,
        submit: '保存',
        open: (user: User) => openDetail(user, lighthouseRecord.title),
        saved: savedValues,
        request: {
            url: `${referencesPath}/${lighthouseRecord.publicId}`,
            method: 'put',
        },
    },
];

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
    {
        way: 'Esc',
        close: (user: User) => user.keyboard('{Escape}'),
    },
    {
        way: 'モーダルの外',
        close: async (user: User) => {
            const overlay = document.querySelector(
                '[data-slot="dialog-overlay"]',
            );

            if (!overlay) {
                throw new Error('モーダルの外側が無い');
            }

            await user.click(overlay);
        },
    },
];

const modalsAndCloseWays = modals.flatMap((modal) =>
    closeWays.map((closeWay) => ({ ...modal, ...closeWay })),
);

const modalsAndFields = modals.flatMap((modal) =>
    fields.map((target) => ({ ...modal, ...target })),
);

describe('参考文献のページの表示', () => {
    test('タブのタイトルに「参考文献 - 星降る街の記録」が渡される', () => {
        render(<ReferenceIndex {...makeReferenceIndexProps()} />);

        expect(screen.getByTestId('head-title').textContent).toBe(
            '参考文献 - 星降る街の記録',
        );
    });

    test('「作品一覧に戻る」の行き先は /stories', () => {
        render(<ReferenceIndex {...makeReferenceIndexProps()} />);

        expect(
            screen.getByRole('link', { name: '作品一覧に戻る' }),
        ).toHaveAttribute('href', '/stories');
    });

    test('作品内ナビに「参考文献」があり、「参考文献」だけが今いるページになる', () => {
        render(<ReferenceIndex {...makeReferenceIndexProps()} />);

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
        ).toEqual([
            { label: '参考文献', href: referencesPath, current: 'page' },
        ]);
    });
});

describe('一覧の出典のリンク', () => {
    const newTabNote = '（新しいタブで開く）';

    function renderSource(source: string) {
        render(
            <ReferenceIndex
                {...makeReferenceIndexProps([{ ...towerPhotos, source }])}
            />,
        );

        return within(screen.getByRole('list', { name: '参考文献' })).getByRole(
            'listitem',
        );
    }

    test.each([
        {
            source: 'https://example.com/a?b=1#c',
            urls: ['https://example.com/a?b=1#c'],
        },
        {
            source: '星空の会 https://example.com/a（2026年閲覧）',
            urls: ['https://example.com/a'],
        },
        {
            source: 'https://example.com/aを参照',
            urls: ['https://example.com/a'],
        },
        {
            source: 'https://example.com/a\nhttp://example.org/b',
            urls: ['https://example.com/a', 'http://example.org/b'],
        },
        {
            source: 'See https://example.com/a.',
            urls: ['https://example.com/a'],
        },
        {
            source: 'https://example.com/a, 2026',
            urls: ['https://example.com/a'],
        },
        {
            source: '(https://example.com/a)',
            urls: ['https://example.com/a'],
        },
        {
            source: 'https://example.com/wiki/Star_(poem)',
            urls: ['https://example.com/wiki/Star_(poem)'],
        },
        { source: '港町書房、2019年、p.42', urls: [] },
        { source: 'www.example.com', urls: [] },
        { source: 'javascript:alert(1)', urls: [] },
        { source: 'ftp://example.com', urls: [] },
        { source: 'https://', urls: [] },
        { source: '港町書房\n\n2019年  p.42', urls: [] },
    ])(
        '出典 $source のうち、リンクになるのは $urls で、ほかの文字は元のまま表示される',
        ({ source, urls }) => {
            const item = renderSource(source);
            const links = within(item).queryAllByRole('link');

            expect(links.map((link) => link.getAttribute('href'))).toEqual(
                urls,
            );
            expect(
                links.map((link) => link.textContent?.replace(newTabNote, '')),
            ).toEqual(urls);
            expect(item.textContent?.replaceAll(newTabNote, '')).toBe(
                `${towerPhotos.title}${source}`,
            );
        },
    );

    test('リンクは新しいタブで開き、押しても詳細のモーダルは開かない', async () => {
        const user = userEvent.setup();
        const item = renderSource('星空の会 https://example.com/a');
        const link = within(item).getByRole('link');

        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');

        await user.click(link);

        expect(openDialogHeadings()).toEqual([]);
    });
});

describe('モーダルを開く', () => {
    test('参考文献が 0 件でも、「参考文献を追加」を押すと欄が空の追加のモーダルが開き、「削除」は無い', async () => {
        const user = userEvent.setup();
        render(<ReferenceIndex {...makeEmptyReferenceIndexProps()} />);

        await openCreate(user);

        expectFields(createHeading, emptyValues);
        expect(
            within(dialog(createHeading)).queryByRole('button', {
                name: '削除',
            }),
        ).not.toBeInTheDocument();
    });

    test('追加のモーダルは、閉じてから開き直しても空で、前の入力もエラーも残らない', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<ReferenceIndex {...makeReferenceIndexProps()} />);

        await openCreate(user);
        await user.type(field(createHeading, 'タイトル'), ' ');
        await user.type(field(createHeading, '著者'), '書いた著者');
        await user.type(field(createHeading, '出典'), '書いた出典');
        await user.type(field(createHeading, 'メモ'), '書いたメモ');
        await user.click(button(createHeading, '追加'));
        await visits.fail({ title: titleError });

        expect(screen.getByText(titleError)).toBeVisible();

        await user.click(button(createHeading, 'キャンセル'));
        await user.click(button(discardHeading, '保存せずに閉じる'));
        await expectOpenDialogs([]);
        await openCreate(user);

        expectFields(createHeading, emptyValues);
        expect(field(createHeading, 'タイトル')).not.toHaveAttribute(
            'aria-invalid',
            'true',
        );
        expect(screen.queryByText(titleError)).not.toBeInTheDocument();
    });

    test('一覧の参考文献を押すと、その参考文献の保存済みの値が入った詳細のモーダルが開き、「削除」がある', async () => {
        const user = userEvent.setup();
        render(<ReferenceIndex {...makeReferenceIndexProps()} />);

        await openDetail(user, '灯台守の記録');

        expectFields(detailHeading, {
            title: '灯台守の記録',
            author: '海野 灯、北川 守',
            source: '港町書房、2019年、p.42-58\nhttps://example.com/books/lighthouse',
            memo: '灯台守の一日の流れが詳しい。\n\n「灯守」の見回りの描写に使う。',
        });
        expect(button(detailHeading, '削除')).toBeInTheDocument();

        await user.click(button(detailHeading, 'キャンセル'));
        await expectOpenDialogs([]);
        await openDetail(user, '古い塔の写真集');

        expectFields(detailHeading, {
            ...emptyValues,
            title: '古い塔の写真集',
        });
    });
});

describe.each(modals)(
    '$modal のモーダルの送信',
    ({ heading, submit, open, saved, request }) => {
        test('入力した値が、空白を削らずにそのまま送られる', async () => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<ReferenceIndex {...makeReferenceIndexProps()} />);

            await open(user);

            for (const { label } of fields) {
                await user.clear(field(heading, label));
            }

            await user.type(field(heading, 'タイトル'), '　 時計塔の本 ');
            await user.type(field(heading, '著者'), ' 北川 守　');
            await user.type(
                field(heading, '出典'),
                ' 港町書房{Enter}{Enter}2019年　',
            );
            await user.type(
                field(heading, 'メモ'),
                ' 一行目{Enter}{Enter}三行目　',
            );
            await user.click(button(heading, submit));

            expect(visits.sent()).toEqual([
                {
                    ...request,
                    data: {
                        title: '　 時計塔の本 ',
                        author: ' 北川 守　',
                        source: ' 港町書房\n\n2019年　',
                        memo: ' 一行目\n\n三行目　',
                    },
                },
            ]);
        });

        test.each([
            { label: 'タイトル', key: 'title' },
            { label: '著者', key: 'author' },
        ] as const)(
            '「$label」で Enter を押すと 1 回送信される',
            async ({ label, key }) => {
                const visits = controlRouterVisits();
                const user = userEvent.setup();
                render(<ReferenceIndex {...makeReferenceIndexProps()} />);

                await open(user);
                await user.type(field(heading, label), 'とけい{Enter}');

                expect(visits.sent()).toEqual([
                    {
                        ...request,
                        data: { ...saved, [key]: `${saved[key]}とけい` },
                    },
                ]);
            },
        );

        test.each([{ label: '出典' }, { label: 'メモ' }] as const)(
            '「$label」で Enter を押すと改行が入り、送信されない',
            async ({ label }) => {
                const visits = controlRouterVisits();
                const user = userEvent.setup();
                render(<ReferenceIndex {...makeReferenceIndexProps()} />);

                await open(user);
                await user.clear(field(heading, label));
                await user.type(field(heading, label), '一行目{Enter}二行目');

                expect(field(heading, label)).toHaveValue('一行目\n二行目');
                expect(visits.sent()).toHaveLength(0);
            },
        );

        test('成功すると、モーダルが閉じて一覧に戻り、未保存の確認は出ない', async () => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            const { rerender } = render(
                <ReferenceIndex {...makeReferenceIndexProps()} />,
            );

            await open(user);
            await user.clear(field(heading, 'タイトル'));
            await user.type(field(heading, 'タイトル'), ' 時計塔の本 ');
            await user.click(button(heading, submit));
            // Inertia は、新しい props を渡してから onSuccess を呼ぶ
            rerender(
                <ReferenceIndex
                    {...makeReferenceIndexProps([
                        { ...lighthouseRecord, title: '時計塔の本' },
                        towerPhotos,
                    ])}
                />,
            );
            await visits.succeed();

            await expectOpenDialogs([]);
            expect(
                screen.getByRole('list', { name: '参考文献' }),
            ).toBeVisible();

            await openDetail(user, '時計塔の本');

            expectFields(detailHeading, {
                ...savedValues,
                title: '時計塔の本',
            });
        });

        test.each(fields)(
            'サーバーが「$label」のエラーを返すと、モーダルは開いたままで、その欄にメッセージが付き、入力した値が残る',
            async ({ key, label, error }) => {
                const visits = controlRouterVisits();
                const user = userEvent.setup();
                render(<ReferenceIndex {...makeReferenceIndexProps()} />);

                await open(user);
                await appendToAllFields(user, heading, ' 追記 ');
                await user.click(button(heading, submit));
                await visits.fail({ [key]: error });

                await expectOpenDialogs([heading]);
                expect(screen.getByText(error)).toBeVisible();
                expect(field(heading, label)).toHaveAttribute(
                    'aria-invalid',
                    'true',
                );
                expect(field(heading, label)).toHaveAccessibleDescription(
                    expect.stringContaining(error),
                );

                for (const other of fields.filter((f) => f.key !== key)) {
                    expect(field(heading, other.label)).not.toHaveAttribute(
                        'aria-invalid',
                        'true',
                    );
                }

                expectFields(heading, appended(saved, ' 追記 '));
            },
        );

        test('送信中は、重ねて押しても送信は 1 回だけで、どの操作でもモーダルは閉じない', async () => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<ReferenceIndex {...makeReferenceIndexProps()} />);

            await open(user);
            await user.type(field(heading, 'タイトル'), '時計塔');
            await user.click(button(heading, submit));
            await user.click(button(heading, submit));
            await user.type(field(heading, 'タイトル'), '{Enter}');

            for (const { close } of closeWays) {
                await close(user, heading);

                expect(openDialogHeadings()).toEqual([heading]);
            }

            expect(visits.sent()).toHaveLength(1);
        });
    },
);

describe('未保存の入力があるときの確認', () => {
    test.each(modalsAndCloseWays)(
        '$modal のモーダルで未保存の入力があるまま $way を押すと、閉じずに確認が出る',
        async ({ heading, open, close }) => {
            const user = userEvent.setup();
            render(<ReferenceIndex {...makeReferenceIndexProps()} />);

            await open(user);
            await user.type(field(heading, 'タイトル'), '書きかけ');
            await close(user, heading);

            await expectOpenDialogs([heading, discardHeading]);
        },
    );

    test.each(modalsAndFields)(
        '$modal のモーダルで「$label」だけを変えたときも、確認が出る',
        async ({ heading, open, label }) => {
            const user = userEvent.setup();
            render(<ReferenceIndex {...makeReferenceIndexProps()} />);

            await open(user);
            await user.type(field(heading, label), '書きかけ');
            await user.click(button(heading, 'キャンセル'));

            await expectOpenDialogs([heading, discardHeading]);
        },
    );

    test.each(modalsAndCloseWays)(
        '$modal のモーダルで何も変えずに $way を押すと、確認は出ずに閉じる',
        async ({ heading, open, close }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<ReferenceIndex {...makeReferenceIndexProps()} />);

            await open(user);
            await close(user, heading);

            await expectOpenDialogs([]);
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test.each(modals)(
        '$modal のモーダルで、打ってから元の値に戻したら、確認は出ずに閉じる',
        async ({ heading, open, saved }) => {
            const user = userEvent.setup();
            render(<ReferenceIndex {...makeReferenceIndexProps()} />);

            await open(user);
            await appendToAllFields(user, heading, 'あ{Backspace}');
            expectFields(heading, saved);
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
        modals.flatMap((modal) =>
            stayWays.map((stayWay) => ({ ...modal, ...stayWay })),
        ),
    )(
        '確認を $way で閉じると、$modal のモーダルに戻り、入力した値が残る',
        async ({ heading, open, saved, stay }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<ReferenceIndex {...makeReferenceIndexProps()} />);

            await open(user);
            await appendToAllFields(user, heading, '途中');
            await user.click(button(heading, 'キャンセル'));
            await expectOpenDialogs([heading, discardHeading]);
            await stay(user);

            await expectOpenDialogs([heading]);
            expectFields(heading, appended(saved, '途中'));
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test.each(modals)(
        '「保存せずに閉じる」を押すと、確認も $modal のモーダルも閉じて何も送信されず、開き直すと元の値になる',
        async ({ heading, open, saved }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<ReferenceIndex {...makeReferenceIndexProps()} />);

            await open(user);
            await appendToAllFields(user, heading, '途中');
            await user.click(button(heading, 'キャンセル'));
            await user.click(button(discardHeading, '保存せずに閉じる'));

            await expectOpenDialogs([]);
            expect(visits.sent()).toHaveLength(0);

            await open(user);

            expectFields(heading, saved);
        },
    );
});

describe('参考文献の削除', () => {
    async function openDeleteWithUnsavedInput(user: User) {
        await openDetail(user, lighthouseRecord.title);
        await appendToAllFields(user, detailHeading, '途中');
        await user.click(button(detailHeading, '削除'));
        await expectOpenDialogs([detailHeading, deleteHeading]);
    }

    const cancelWays = [
        {
            way: '「キャンセル」',
            cancel: (user: User) =>
                user.click(button(deleteHeading, 'キャンセル')),
        },
        {
            way: '閉じるボタン',
            cancel: (user: User) => user.click(button(deleteHeading, 'Close')),
        },
        { way: 'Esc', cancel: (user: User) => user.keyboard('{Escape}') },
    ];

    test('「削除」を押すと、保存済みのタイトルが入った確認が出て、まだ何も送信されない', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<ReferenceIndex {...makeReferenceIndexProps()} />);

        await openDeleteWithUnsavedInput(user);

        expect(dialog(deleteHeading)).toHaveAccessibleDescription(
            '「灯台守の記録」を削除します。削除すると元に戻せません。',
        );
        expect(visits.sent()).toHaveLength(0);
    });

    test.each(cancelWays)(
        '確認を $way で閉じると、詳細のモーダルに戻り、入力した値が残る',
        async ({ cancel }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<ReferenceIndex {...makeReferenceIndexProps()} />);

            await openDeleteWithUnsavedInput(user);
            await cancel(user);

            await expectOpenDialogs([detailHeading]);
            expectFields(detailHeading, appended(savedValues, '途中'));
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test('「削除する」を重ねて押しても DELETE は 1 回だけで、送信中は閉じず、成功すると未保存の確認を出さずに両方のモーダルが閉じる', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        const { rerender } = render(
            <ReferenceIndex {...makeReferenceIndexProps()} />,
        );

        await openDeleteWithUnsavedInput(user);
        await user.click(button(deleteHeading, '削除する'));
        await user.click(button(deleteHeading, '削除する'));

        for (const { cancel } of cancelWays) {
            await cancel(user);

            expect(openDialogHeadings()).toHaveLength(2);
        }

        expect(visits.sent()).toHaveLength(1);
        expect(visits.sent()[0]).toMatchObject({
            url: `${referencesPath}/${lighthouseRecord.publicId}`,
            method: 'delete',
        });

        // Inertia は、新しい props を渡してから onSuccess を呼ぶ
        rerender(
            <ReferenceIndex {...makeReferenceIndexProps([towerPhotos])} />,
        );
        await visits.succeed();

        await expectOpenDialogs([]);
    });
});
