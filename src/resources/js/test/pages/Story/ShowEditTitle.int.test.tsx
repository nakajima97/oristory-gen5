import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import StoryShow from '@/pages/Story/Show';
import { controlRouterVisits } from '@/test/helpers/inertia';
import { makeStoryShowProps } from '@/test/helpers/stories';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return { ...actual, Head: () => null };
});

afterEach(() => {
    vi.restoreAllMocks();
});

type User = ReturnType<typeof userEvent.setup>;

const dialogTitle = 'タイトルを編集';
const savedTitle = '星降る街の記録';
const storyPath = '/stories/q7RkZ2mWc9TbX4LpVn8Ys';
const requiredError = 'タイトルを入力してください';

function dialog() {
    return screen.getByRole('dialog', { name: dialogTitle });
}

function titleInput() {
    return within(dialog()).getByRole('textbox', { name: 'タイトル' });
}

function button(name: string) {
    return within(dialog()).getByRole('button', { name });
}

async function openDialog(user: User) {
    await user.click(screen.getByRole('button', { name: dialogTitle }));

    expect(dialog()).toBeInTheDocument();
}

async function expectClosed() {
    await waitFor(() =>
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
}

function expectTitleWithoutError(title: string) {
    expect(titleInput()).toHaveValue(title);
    expect(titleInput()).not.toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByText(requiredError)).not.toBeInTheDocument();
}

const closeWays = [
    {
        way: '「キャンセル」',
        close: (user: User) => user.click(button('キャンセル')),
    },
    {
        way: '右上の×',
        close: (user: User) => user.click(button('Close')),
    },
    {
        way: 'Esc',
        close: (user: User) => user.keyboard('{Escape}'),
    },
    {
        way: 'ダイアログの外側',
        close: async (user: User) => {
            const overlay = document.querySelector(
                '[data-slot="dialog-overlay"]',
            );

            if (!overlay) {
                throw new Error('ダイアログの外側が無い');
            }

            await user.click(overlay);
        },
    },
];

describe('作品のタイトルの編集', () => {
    test('「タイトルを編集」を押すと、今のタイトルが入ったダイアログが開き、タイトル欄にフォーカスが当たる', async () => {
        const user = userEvent.setup();
        render(<StoryShow {...makeStoryShowProps()} />);

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        await openDialog(user);

        expectTitleWithoutError(savedTitle);
        await waitFor(() => expect(titleInput()).toHaveFocus());
    });

    test.each([
        {
            way: '「保存」',
            submit: (user: User) => user.click(button('保存')),
        },
        {
            way: 'Enter',
            submit: (user: User) => user.type(titleInput(), '{Enter}'),
        },
    ])(
        '$way を押すと、入力した値が空白を削らずにそのまま 1 回だけ PUT される',
        async ({ submit }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StoryShow {...makeStoryShowProps()} />);

            await openDialog(user);
            await user.clear(titleInput());
            await user.type(titleInput(), '　 流星の町の記録 ');
            await submit(user);

            expect(visits.sent()).toEqual([
                {
                    url: storyPath,
                    method: 'put',
                    data: { title: '　 流星の町の記録 ' },
                },
            ]);
        },
    );

    test('保存に成功するとダイアログが閉じ、開き直すと保存後のタイトルが入っている', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        const { rerender } = render(<StoryShow {...makeStoryShowProps()} />);

        await openDialog(user);
        await user.clear(titleInput());
        await user.type(titleInput(), ' 流星の町の記録 ');
        await user.click(button('保存'));
        // Inertia は、新しい props を渡してから onSuccess を呼ぶ
        rerender(
            <StoryShow {...makeStoryShowProps({ title: '流星の町の記録' })} />,
        );
        await visits.succeed();

        await expectClosed();

        await openDialog(user);

        expectTitleWithoutError('流星の町の記録');
    });

    test('サーバーがエラーを返すと、ダイアログは開いたままで、タイトル欄にエラーが出て、入力した値は残る', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<StoryShow {...makeStoryShowProps()} />);

        await openDialog(user);
        await user.clear(titleInput());
        await user.type(titleInput(), '　 ');
        await user.click(button('保存'));
        await visits.fail({ title: requiredError });

        expect(within(dialog()).getByText(requiredError)).toBeVisible();
        expect(titleInput()).toHaveAttribute('aria-invalid', 'true');
        expect(titleInput()).toHaveAccessibleDescription(requiredError);
        expect(titleInput()).toHaveValue('　 ');
        expect(button('保存')).toBeEnabled();
    });

    test('送信中は、重ねて押しても送信は 1 回だけで、どの操作でもダイアログは閉じない', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<StoryShow {...makeStoryShowProps()} />);

        await openDialog(user);
        await user.type(titleInput(), '（改題）');
        await user.click(button('保存'));
        await user.click(button('保存'));
        await user.type(titleInput(), '{Enter}');

        for (const { close } of closeWays) {
            await close(user);

            expect(dialog()).toBeInTheDocument();
        }

        expect(visits.sent()).toHaveLength(1);
    });

    test.each(closeWays)(
        '入力を変えてから $way で閉じると、確認を出さずに閉じ、何も送信されず、開き直すと今のタイトルに戻っている',
        async ({ close }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StoryShow {...makeStoryShowProps()} />);

            await openDialog(user);
            await user.type(titleInput(), '（改題）');
            await close(user);

            await expectClosed();
            expect(visits.sent()).toHaveLength(0);

            await openDialog(user);

            expectTitleWithoutError(savedTitle);
        },
    );

    test.each(closeWays)(
        'エラーが出た後に $way で閉じて開き直すと、今のタイトルが入っていて、前の入力もエラーも残らない',
        async ({ close }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StoryShow {...makeStoryShowProps()} />);

            await openDialog(user);
            await user.clear(titleInput());
            await user.type(titleInput(), '　 ');
            await user.click(button('保存'));
            await visits.fail({ title: requiredError });
            await close(user);
            await expectClosed();

            await openDialog(user);

            expectTitleWithoutError(savedTitle);
        },
    );
});
