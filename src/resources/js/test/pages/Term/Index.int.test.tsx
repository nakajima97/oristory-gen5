import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import TermIndex from '@/pages/Term/Index';
import { controlRouterVisits } from '@/test/helpers/inertia';
import {
    northTower,
    makeEmptyTermIndexProps,
    makeTermIndexProps,
    lampkeeper,
} from '@/test/helpers/terms';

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

const termsPath = '/stories/q7RkZ2mWc9TbX4LpVn8Ys/terms';
const nameError = '名前を入力してください';
const readingError = '読みは100文字以内で入力してください';
const descriptionError = '説明は10,000文字以内で入力してください';

const createTitle = '用語を追加';
const detailTitle = '用語の詳細';
const discardTitle = '保存していない入力があります';
const deleteTitle = '用語を削除しますか？';

function dialog(title: string) {
    return screen.getByRole('dialog', { name: title });
}

function nameInput(title: string) {
    return within(dialog(title)).getByRole('textbox', { name: '名前' });
}

function readingInput(title: string) {
    return within(dialog(title)).getByRole('textbox', { name: '読み' });
}

function descriptionInput(title: string) {
    return within(dialog(title)).getByRole('textbox', { name: '説明' });
}

function button(title: string, name: string) {
    return within(dialog(title)).getByRole('button', { name });
}

function expectFields(
    title: string,
    values: { name: string; reading: string; description: string },
) {
    expect(nameInput(title)).toHaveValue(values.name);
    expect(readingInput(title)).toHaveValue(values.reading);
    expect(descriptionInput(title)).toHaveValue(values.description);
}

// 確認が重なっている間、下のモーダルは支援技術から隠れるので、隠れたものも含めて探す
function openDialogTitles() {
    return screen
        .queryAllByRole('dialog', { hidden: true })
        .map(
            (element) =>
                within(element).getByRole('heading', { hidden: true })
                    .textContent,
        );
}

async function expectOpenDialogs(titles: string[]) {
    await waitFor(() =>
        expect(openDialogTitles().toSorted()).toEqual(titles.toSorted()),
    );
}

async function openCreate(user: User) {
    await user.click(screen.getByRole('button', { name: createTitle }));
    await expectOpenDialogs([createTitle]);
}

async function openDetail(user: User, name: string) {
    await user.click(screen.getByRole('button', { name }));
    await expectOpenDialogs([detailTitle]);
}

const modals = [
    {
        modal: '追加',
        title: createTitle,
        submit: '追加',
        open: openCreate,
        saved: { name: '', reading: '', description: '' },
        request: { url: termsPath, method: 'post' },
    },
    {
        modal: '詳細',
        title: detailTitle,
        submit: '保存',
        open: (user: User) => openDetail(user, lampkeeper.name),
        saved: {
            name: lampkeeper.name,
            reading: lampkeeper.reading,
            description: lampkeeper.description,
        },
        request: { url: `${termsPath}/${lampkeeper.publicId}`, method: 'put' },
    },
];

const closeWays = [
    {
        way: '「キャンセル」',
        close: (user: User, title: string) =>
            user.click(button(title, 'キャンセル')),
    },
    {
        way: '閉じるボタン',
        close: (user: User, title: string) =>
            user.click(button(title, 'Close')),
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

describe('用語のページの表示', () => {
    test('タブのタイトルに「用語集 - 星降る街の記録」が渡される', () => {
        render(<TermIndex {...makeTermIndexProps()} />);

        expect(screen.getByTestId('head-title').textContent).toBe(
            '用語集 - 星降る街の記録',
        );
    });

    test('「作品一覧に戻る」の行き先は /stories', () => {
        render(<TermIndex {...makeTermIndexProps()} />);

        expect(
            screen.getByRole('link', { name: '作品一覧に戻る' }),
        ).toHaveAttribute('href', '/stories');
    });

    test('作品内ナビに「用語集」があり、「用語集」だけが今いるページになる', () => {
        render(<TermIndex {...makeTermIndexProps()} />);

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
        ).toEqual([{ label: '用語集', href: termsPath, current: 'page' }]);
    });
});

describe('モーダルを開く', () => {
    test('用語が 0 件でも、「用語を追加」を押すと欄が空の追加のモーダルが開き、「削除」は無い', async () => {
        const user = userEvent.setup();
        render(<TermIndex {...makeEmptyTermIndexProps()} />);

        await openCreate(user);

        expectFields(createTitle, { name: '', reading: '', description: '' });
        expect(
            within(dialog(createTitle)).queryByRole('button', { name: '削除' }),
        ).not.toBeInTheDocument();
    });

    test('追加のモーダルは、閉じてから開き直しても空で、前の入力もエラーも残らない', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<TermIndex {...makeTermIndexProps()} />);

        await openCreate(user);
        await user.type(nameInput(createTitle), ' ');
        await user.type(readingInput(createTitle), '書いた読み');
        await user.type(descriptionInput(createTitle), '書いた説明');
        await user.click(button(createTitle, '追加'));
        await visits.fail({ name: nameError });

        expect(screen.getByText(nameError)).toBeVisible();

        await user.click(button(createTitle, 'キャンセル'));
        await user.click(button(discardTitle, '保存せずに閉じる'));
        await expectOpenDialogs([]);
        await openCreate(user);

        expectFields(createTitle, { name: '', reading: '', description: '' });
        expect(nameInput(createTitle)).not.toHaveAttribute(
            'aria-invalid',
            'true',
        );
        expect(screen.queryByText(nameError)).not.toBeInTheDocument();
    });

    test('一覧の用語を押すと、その用語の保存済みの値が入った詳細のモーダルが開き、「削除」がある', async () => {
        const user = userEvent.setup();
        render(<TermIndex {...makeTermIndexProps()} />);

        await openDetail(user, '灯守');

        expectFields(detailTitle, {
            name: '灯守',
            reading: 'ひもり',
            description:
                '街の灯りを見回る人々の組織。\n\n北の塔に暮らしている。',
        });
        expect(button(detailTitle, '削除')).toBeInTheDocument();

        await user.click(button(detailTitle, 'キャンセル'));
        await expectOpenDialogs([]);
        await openDetail(user, '北の塔');

        expectFields(detailTitle, {
            name: '北の塔',
            reading: '',
            description: '',
        });
    });
});

describe.each(modals)(
    '$modal のモーダルの送信',
    ({ title, submit, open, saved, request }) => {
        test('入力した値が、空白を削らずにそのまま送られる', async () => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<TermIndex {...makeTermIndexProps()} />);

            await open(user);
            await user.clear(nameInput(title));
            await user.type(nameInput(title), '　 時計塔 ');
            await user.clear(readingInput(title));
            await user.type(readingInput(title), ' とけいとう　');
            await user.clear(descriptionInput(title));
            await user.type(
                descriptionInput(title),
                ' 一行目{Enter}{Enter}三行目　',
            );
            await user.click(button(title, submit));

            expect(visits.sent()).toEqual([
                {
                    ...request,
                    data: {
                        name: '　 時計塔 ',
                        reading: ' とけいとう　',
                        description: ' 一行目\n\n三行目　',
                    },
                },
            ]);
        });

        test.each([
            { field: '名前', key: 'name', input: nameInput },
            { field: '読み', key: 'reading', input: readingInput },
        ] as const)(
            '「$field」で Enter を押すと 1 回送信される',
            async ({ key, input }) => {
                const visits = controlRouterVisits();
                const user = userEvent.setup();
                render(<TermIndex {...makeTermIndexProps()} />);

                await open(user);
                await user.type(input(title), 'とけい{Enter}');

                expect(visits.sent()).toEqual([
                    {
                        ...request,
                        data: { ...saved, [key]: `${saved[key]}とけい` },
                    },
                ]);
            },
        );

        test('「説明」で Enter を押すと改行が入り、送信されない', async () => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<TermIndex {...makeTermIndexProps()} />);

            await open(user);
            await user.clear(descriptionInput(title));
            await user.type(descriptionInput(title), '一行目{Enter}二行目');

            expect(descriptionInput(title)).toHaveValue('一行目\n二行目');
            expect(visits.sent()).toHaveLength(0);
        });

        test('成功すると、モーダルが閉じて一覧に戻り、未保存の確認は出ない', async () => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            const { rerender } = render(
                <TermIndex {...makeTermIndexProps()} />,
            );

            await open(user);
            await user.clear(nameInput(title));
            await user.type(nameInput(title), ' 時計塔 ');
            await user.click(button(title, submit));
            // Inertia は、新しい props を渡してから onSuccess を呼ぶ
            rerender(
                <TermIndex
                    {...makeTermIndexProps([
                        { ...lampkeeper, name: '時計塔' },
                        northTower,
                    ])}
                />,
            );
            await visits.succeed();

            await expectOpenDialogs([]);
            expect(screen.getByRole('list', { name: '用語集' })).toBeVisible();

            await openDetail(user, '時計塔');

            expectFields(detailTitle, {
                name: '時計塔',
                reading: lampkeeper.reading,
                description: lampkeeper.description,
            });
        });

        test.each([
            {
                field: '名前',
                key: 'name',
                message: nameError,
                invalid: nameInput,
                valid: [readingInput, descriptionInput],
            },
            {
                field: '読み',
                key: 'reading',
                message: readingError,
                invalid: readingInput,
                valid: [nameInput, descriptionInput],
            },
            {
                field: '説明',
                key: 'description',
                message: descriptionError,
                invalid: descriptionInput,
                valid: [nameInput, readingInput],
            },
        ])(
            'サーバーが「$field」のエラーを返すと、モーダルは開いたままで、その欄にメッセージが付き、入力した値が残る',
            async ({ key, message, invalid, valid }) => {
                const visits = controlRouterVisits();
                const user = userEvent.setup();
                render(<TermIndex {...makeTermIndexProps()} />);

                await open(user);
                await user.clear(nameInput(title));
                await user.type(nameInput(title), ' 書いた名前 ');
                await user.clear(readingInput(title));
                await user.type(readingInput(title), ' 書いた読み ');
                await user.clear(descriptionInput(title));
                await user.type(descriptionInput(title), ' 書いた説明 ');
                await user.click(button(title, submit));
                await visits.fail({ [key]: message });

                await expectOpenDialogs([title]);
                expect(screen.getByText(message)).toBeVisible();
                expect(invalid(title)).toHaveAttribute('aria-invalid', 'true');
                expect(invalid(title)).toHaveAccessibleDescription(message);
                for (const input of valid) {
                    expect(input(title)).not.toHaveAttribute(
                        'aria-invalid',
                        'true',
                    );
                }
                expectFields(title, {
                    name: ' 書いた名前 ',
                    reading: ' 書いた読み ',
                    description: ' 書いた説明 ',
                });
            },
        );

        test('送信中は、重ねて押しても送信は 1 回だけで、どの操作でもモーダルは閉じない', async () => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<TermIndex {...makeTermIndexProps()} />);

            await open(user);
            await user.type(nameInput(title), '時計塔');
            await user.click(button(title, submit));
            await user.click(button(title, submit));
            await user.type(nameInput(title), '{Enter}');

            for (const { close } of closeWays) {
                await close(user, title);

                expect(openDialogTitles()).toEqual([title]);
            }

            expect(visits.sent()).toHaveLength(1);
        });
    },
);

describe('未保存の入力があるときの確認', () => {
    test.each(modalsAndCloseWays)(
        '$modal のモーダルで未保存の入力があるまま $way を押すと、閉じずに確認が出る',
        async ({ title, open, close }) => {
            const user = userEvent.setup();
            render(<TermIndex {...makeTermIndexProps()} />);

            await open(user);
            await user.type(nameInput(title), '書きかけ');
            await close(user, title);

            await expectOpenDialogs([title, discardTitle]);
        },
    );

    test.each(
        modals.flatMap((modal) => [
            { ...modal, field: '読み', input: readingInput },
            { ...modal, field: '説明', input: descriptionInput },
        ]),
    )(
        '$modal のモーダルで「$field」だけを変えたときも、確認が出る',
        async ({ title, open, input }) => {
            const user = userEvent.setup();
            render(<TermIndex {...makeTermIndexProps()} />);

            await open(user);
            await user.type(input(title), '書きかけ');
            await user.click(button(title, 'キャンセル'));

            await expectOpenDialogs([title, discardTitle]);
        },
    );

    test.each(modalsAndCloseWays)(
        '$modal のモーダルで何も変えずに $way を押すと、確認は出ずに閉じる',
        async ({ title, open, close }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<TermIndex {...makeTermIndexProps()} />);

            await open(user);
            await close(user, title);

            await expectOpenDialogs([]);
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test.each(modals)(
        '$modal のモーダルで、打ってから元の値に戻したら、確認は出ずに閉じる',
        async ({ title, open, saved }) => {
            const user = userEvent.setup();
            render(<TermIndex {...makeTermIndexProps()} />);

            await open(user);
            await user.type(nameInput(title), 'あ{Backspace}');
            await user.type(readingInput(title), 'あ{Backspace}');
            await user.type(descriptionInput(title), 'あ{Backspace}');
            expectFields(title, saved);
            await user.click(button(title, 'キャンセル'));

            await expectOpenDialogs([]);
        },
    );

    const stayWays = [
        {
            way: '「入力に戻る」',
            stay: (user: User) =>
                user.click(button(discardTitle, '入力に戻る')),
        },
        {
            way: '閉じるボタン',
            stay: (user: User) => user.click(button(discardTitle, 'Close')),
        },
        { way: 'Esc', stay: (user: User) => user.keyboard('{Escape}') },
    ];

    test.each(
        modals.flatMap((modal) =>
            stayWays.map((stayWay) => ({ ...modal, ...stayWay })),
        ),
    )(
        '確認を $way で閉じると、$modal のモーダルに戻り、入力した値が残る',
        async ({ title, open, saved, stay }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<TermIndex {...makeTermIndexProps()} />);

            await open(user);
            await user.type(nameInput(title), '書きかけ');
            await user.type(readingInput(title), 'よみ');
            await user.type(descriptionInput(title), '途中');
            await user.click(button(title, 'キャンセル'));
            await expectOpenDialogs([title, discardTitle]);
            await stay(user);

            await expectOpenDialogs([title]);
            expectFields(title, {
                name: `${saved.name}書きかけ`,
                reading: `${saved.reading}よみ`,
                description: `${saved.description}途中`,
            });
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test.each(modals)(
        '「保存せずに閉じる」を押すと、確認も $modal のモーダルも閉じて何も送信されず、開き直すと元の値になる',
        async ({ title, open, saved }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<TermIndex {...makeTermIndexProps()} />);

            await open(user);
            await user.type(nameInput(title), '書きかけ');
            await user.type(readingInput(title), 'よみ');
            await user.type(descriptionInput(title), '途中');
            await user.click(button(title, 'キャンセル'));
            await user.click(button(discardTitle, '保存せずに閉じる'));

            await expectOpenDialogs([]);
            expect(visits.sent()).toHaveLength(0);

            await open(user);

            expectFields(title, saved);
        },
    );
});

describe('用語の削除', () => {
    async function openDeleteWithUnsavedInput(user: User) {
        await openDetail(user, lampkeeper.name);
        await user.type(nameInput(detailTitle), '書きかけ');
        await user.type(readingInput(detailTitle), 'よみ');
        await user.type(descriptionInput(detailTitle), '途中');
        await user.click(button(detailTitle, '削除'));
        await expectOpenDialogs([detailTitle, deleteTitle]);
    }

    const cancelWays = [
        {
            way: '「キャンセル」',
            cancel: (user: User) =>
                user.click(button(deleteTitle, 'キャンセル')),
        },
        {
            way: '閉じるボタン',
            cancel: (user: User) => user.click(button(deleteTitle, 'Close')),
        },
        { way: 'Esc', cancel: (user: User) => user.keyboard('{Escape}') },
    ];

    test('「削除」を押すと、保存済みの名前が入った確認が出て、まだ何も送信されない', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<TermIndex {...makeTermIndexProps()} />);

        await openDeleteWithUnsavedInput(user);

        expect(dialog(deleteTitle)).toHaveAccessibleDescription(
            '「灯守」を削除します。削除すると元に戻せません。',
        );
        expect(visits.sent()).toHaveLength(0);
    });

    test.each(cancelWays)(
        '確認を $way で閉じると、詳細のモーダルに戻り、入力した値が残る',
        async ({ cancel }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<TermIndex {...makeTermIndexProps()} />);

            await openDeleteWithUnsavedInput(user);
            await cancel(user);

            await expectOpenDialogs([detailTitle]);
            expectFields(detailTitle, {
                name: `${lampkeeper.name}書きかけ`,
                reading: `${lampkeeper.reading}よみ`,
                description: `${lampkeeper.description}途中`,
            });
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test('「削除する」を重ねて押しても DELETE は 1 回だけで、送信中は閉じず、成功すると未保存の確認を出さずに両方のモーダルが閉じる', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        const { rerender } = render(<TermIndex {...makeTermIndexProps()} />);

        await openDeleteWithUnsavedInput(user);
        await user.click(button(deleteTitle, '削除する'));
        await user.click(button(deleteTitle, '削除する'));

        for (const { cancel } of cancelWays) {
            await cancel(user);

            expect(openDialogTitles()).toHaveLength(2);
        }

        expect(visits.sent()).toHaveLength(1);
        expect(visits.sent()[0]).toMatchObject({
            url: `${termsPath}/${lampkeeper.publicId}`,
            method: 'delete',
        });

        // Inertia は、新しい props を渡してから onSuccess を呼ぶ
        rerender(<TermIndex {...makeTermIndexProps([northTower])} />);
        await visits.succeed();

        await expectOpenDialogs([]);
    });
});
