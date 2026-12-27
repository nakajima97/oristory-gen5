import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import StoryIndex from '@/pages/Story/Index';
import { Toaster } from '@/components/ui/sonner';
import { controlRouterVisits, spyRouterVisits } from '@/test/helpers/inertia';
import { makeStoryIndexProps, makeStoryListItem } from '@/test/helpers/stories';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return { ...actual, Head: () => null };
});

afterEach(() => {
    vi.restoreAllMocks();
});

const threeStories = [
    makeStoryListItem({
        publicId: 'q7RkZ2mWc9TbX4LpVn8Ys',
        title: '星降る街の記録',
        updatedAt: '2026/12/20 18:05',
    }),
    makeStoryListItem({
        publicId: 'B3hNfJ6sUe1GdKw5QaMx0',
        title: '海辺の図書館',
        updatedAt: '2026/12/18 09:30',
    }),
    makeStoryListItem({
        publicId: 't9PzCv4RyL7oHi2EgFb8D',
        title: '灰色の王国',
        updatedAt: '2026/11/02 23:59',
    }),
];

describe('作品一覧ページ', () => {
    test('渡した順に、各行にタイトルと最終更新が表示される', () => {
        render(<StoryIndex {...makeStoryIndexProps(threeStories)} />);

        const rows = within(
            screen.getByRole('list', { name: '作品' }),
        ).getAllByRole('listitem');

        expect(rows).toHaveLength(3);
        threeStories.forEach((story, i) => {
            expect(rows[i]).toHaveTextContent(story.title);
            expect(rows[i]).toHaveTextContent(`最終更新: ${story.updatedAt}`);
        });
    });

    test('作品が 0 件なら「作品がありません」と表示され、リストは表示されない', () => {
        render(<StoryIndex {...makeStoryIndexProps([])} />);

        expect(screen.getByText('作品がありません')).toBeInTheDocument();
        expect(
            screen.queryByRole('list', { name: '作品' }),
        ).not.toBeInTheDocument();
    });

    test('「ログアウト」を押すと /logout へ POST される', async () => {
        const visits = spyRouterVisits();
        const user = userEvent.setup();
        render(<StoryIndex {...makeStoryIndexProps(threeStories)} />);

        await user.click(screen.getByRole('button', { name: 'ログアウト' }));

        expect(visits()).toEqual([{ url: '/logout', method: 'post' }]);
    });

    test('各行が 1 つのリンクで、行き先はその作品の /stories/{公開 ID}', () => {
        render(<StoryIndex {...makeStoryIndexProps(threeStories)} />);

        const rows = within(
            screen.getByRole('list', { name: '作品' }),
        ).getAllByRole('listitem');

        expect(
            rows.map((row) =>
                within(row)
                    .getAllByRole('link')
                    .map((link) => link.getAttribute('href')),
            ),
        ).toEqual([
            ['/stories/q7RkZ2mWc9TbX4LpVn8Ys'],
            ['/stories/B3hNfJ6sUe1GdKw5QaMx0'],
            ['/stories/t9PzCv4RyL7oHi2EgFb8D'],
        ]);
    });

    test.each(
        threeStories.flatMap((story) => [
            {
                publicId: story.publicId,
                target: 'タイトル',
                text: story.title,
            },
            {
                publicId: story.publicId,
                target: '最終更新',
                text: `最終更新: ${story.updatedAt}`,
            },
        ]),
    )(
        '公開 ID が $publicId の作品の「$target」を押すと、その作品の /stories/{公開 ID} へ GET で移動する',
        async ({ publicId, text }) => {
            const visits = spyRouterVisits();
            const user = userEvent.setup();
            render(<StoryIndex {...makeStoryIndexProps(threeStories)} />);

            await user.click(screen.getByText(text));

            expect(visits()).toEqual([
                { url: `/stories/${publicId}`, method: 'get' },
            ]);
        },
    );

    test('タイトルは最大 2 行で省略され、title 属性で全文が見える', () => {
        const longTitle =
            'とても長いタイトルの作品が、どのように折り返されて表示されるのかを確かめるための作品タイトルです。'.repeat(
                4,
            );
        render(
            <StoryIndex
                {...makeStoryIndexProps([
                    makeStoryListItem({ title: longTitle }),
                ])}
            />,
        );

        const title = screen.getByText(longTitle);

        expect(title).toHaveClass('line-clamp-2');
        expect(title).toHaveAttribute('title', longTitle);
    });
});

const requiredError = 'タイトルを入力してください';

function dialog() {
    return screen.getByRole('dialog', { name: '新しい作品' });
}

function titleInput() {
    return within(dialog()).getByRole('textbox', { name: 'タイトル' });
}

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
    await user.click(screen.getByRole('button', { name: '新しい作品' }));

    return dialog();
}

const closeWays = [
    {
        name: '「キャンセル」',
        close: (user: ReturnType<typeof userEvent.setup>) =>
            user.click(
                within(dialog()).getByRole('button', { name: 'キャンセル' }),
            ),
    },
    {
        name: '右上の×',
        close: (user: ReturnType<typeof userEvent.setup>) =>
            user.click(within(dialog()).getByRole('button', { name: 'Close' })),
    },
    {
        name: 'Esc',
        close: (user: ReturnType<typeof userEvent.setup>) =>
            user.keyboard('{Escape}'),
    },
];

describe('作品の作成', () => {
    test.each([
        { label: '作品があるとき', stories: threeStories },
        { label: '作品が 0 件のとき', stories: [] },
    ])('$label も「新しい作品」ボタンがある', ({ stories }) => {
        render(<StoryIndex {...makeStoryIndexProps(stories)} />);

        expect(
            screen.getByRole('button', { name: '新しい作品' }),
        ).toBeInTheDocument();
    });

    test('「新しい作品」を押すとダイアログが開き、タイトル欄は空でフォーカスが当たっている', async () => {
        const user = userEvent.setup();
        render(<StoryIndex {...makeStoryIndexProps(threeStories)} />);

        expect(
            screen.queryByRole('dialog', { name: '新しい作品' }),
        ).not.toBeInTheDocument();

        await openDialog(user);

        expect(titleInput()).toHaveValue('');
        await waitFor(() => expect(titleInput()).toHaveFocus());
    });

    test('タイトルを入力して「作成」を押すと、入力した値がそのまま /stories へ POST される', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<StoryIndex {...makeStoryIndexProps(threeStories)} />);

        await openDialog(user);
        await user.type(titleInput(), '　 星降る街の記録 ');
        await user.click(
            within(dialog()).getByRole('button', { name: '作成' }),
        );

        expect(visits.sent()).toEqual([
            {
                url: '/stories',
                method: 'post',
                data: { title: '　 星降る街の記録 ' },
            },
        ]);
    });

    test('タイトル欄で Enter を押すと、1 回 POST される', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<StoryIndex {...makeStoryIndexProps(threeStories)} />);

        await openDialog(user);
        await user.type(titleInput(), '海辺の図書館{Enter}');

        expect(visits.sent()).toEqual([
            {
                url: '/stories',
                method: 'post',
                data: { title: '海辺の図書館' },
            },
        ]);
    });

    test('送信中は「作成」が押せず、「作成」や Enter を重ねても POST は 1 回だけ', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<StoryIndex {...makeStoryIndexProps(threeStories)} />);

        await openDialog(user);
        await user.type(titleInput(), '海辺の図書館');
        await user.click(
            within(dialog()).getByRole('button', { name: '作成' }),
        );

        const submit = within(dialog()).getByRole('button', { name: '作成' });

        expect(submit).toBeDisabled();

        await user.click(submit);
        await user.type(titleInput(), '{Enter}');

        expect(visits.sent()).toHaveLength(1);
    });

    test('サーバーが errors.title を返すと、ダイアログは開いたまま、タイトル欄にエラーが出て、入力した値は残る', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<StoryIndex {...makeStoryIndexProps(threeStories)} />);

        await openDialog(user);
        await user.type(titleInput(), '　 ');
        await user.click(
            within(dialog()).getByRole('button', { name: '作成' }),
        );
        await visits.fail({ title: requiredError });

        expect(dialog()).toBeInTheDocument();
        expect(within(dialog()).getByText(requiredError)).toBeVisible();
        expect(titleInput()).toHaveAttribute('aria-invalid', 'true');
        expect(titleInput()).toHaveAccessibleDescription(requiredError);
        expect(titleInput()).toHaveValue('　 ');
        expect(
            within(dialog()).getByRole('button', { name: '作成' }),
        ).toBeEnabled();
    });

    test('送信に成功するとダイアログが閉じ、もう一度開くとタイトル欄は空でエラーも出ていない', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<StoryIndex {...makeStoryIndexProps(threeStories)} />);

        await openDialog(user);
        await user.type(titleInput(), '　 ');
        await user.click(
            within(dialog()).getByRole('button', { name: '作成' }),
        );
        await visits.fail({ title: requiredError });

        await user.clear(titleInput());
        await user.type(titleInput(), '海辺の図書館');
        await user.click(
            within(dialog()).getByRole('button', { name: '作成' }),
        );
        await visits.succeed();

        await waitFor(() =>
            expect(
                screen.queryByRole('dialog', { name: '新しい作品' }),
            ).not.toBeInTheDocument(),
        );

        await openDialog(user);

        expect(titleInput()).toHaveValue('');
        expect(titleInput()).not.toHaveAttribute('aria-invalid', 'true');
        expect(screen.queryByText(requiredError)).not.toBeInTheDocument();
        expect(visits.sent()).toHaveLength(2);
    });

    test.each(closeWays)(
        '$name で閉じると POST されず、もう一度開くとタイトル欄は空で前のエラーも出ていない',
        async ({ close }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StoryIndex {...makeStoryIndexProps(threeStories)} />);

            await openDialog(user);
            await user.type(titleInput(), '星降る街の記録');
            await close(user);

            await waitFor(() =>
                expect(
                    screen.queryByRole('dialog', { name: '新しい作品' }),
                ).not.toBeInTheDocument(),
            );
            expect(visits.sent()).toHaveLength(0);

            await openDialog(user);

            expect(titleInput()).toHaveValue('');

            await user.type(titleInput(), '　 ');
            await user.click(
                within(dialog()).getByRole('button', { name: '作成' }),
            );
            await visits.fail({ title: requiredError });
            await close(user);

            await waitFor(() =>
                expect(
                    screen.queryByRole('dialog', { name: '新しい作品' }),
                ).not.toBeInTheDocument(),
            );
            expect(visits.sent()).toHaveLength(1);

            await openDialog(user);

            expect(titleInput()).toHaveValue('');
            expect(titleInput()).not.toHaveAttribute('aria-invalid', 'true');
            expect(screen.queryByText(requiredError)).not.toBeInTheDocument();
        },
    );

    test('作成に成功しても、成功の通知は出ない', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(
            <>
                <StoryIndex {...makeStoryIndexProps(threeStories)} />
                <Toaster />
            </>,
        );

        await openDialog(user);
        await user.type(titleInput(), '海辺の図書館');
        await user.click(
            within(dialog()).getByRole('button', { name: '作成' }),
        );
        await visits.succeed();

        await waitFor(() =>
            expect(
                screen.queryByRole('dialog', { name: '新しい作品' }),
            ).not.toBeInTheDocument(),
        );
        expect(document.querySelectorAll('[data-sonner-toast]')).toHaveLength(
            0,
        );
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});
