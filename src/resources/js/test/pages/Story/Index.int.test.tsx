import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import StoryIndex from '@/pages/Story/Index';
import { spyRouterVisits } from '@/test/helpers/inertia';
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
        id: 3,
        title: '星降る街の記録',
        updatedAt: '2026/12/20 18:05',
    }),
    makeStoryListItem({
        id: 1,
        title: '海辺の図書館',
        updatedAt: '2026/12/18 09:30',
    }),
    makeStoryListItem({
        id: 2,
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

    test('作品の行はリンクにならない', () => {
        render(<StoryIndex {...makeStoryIndexProps(threeStories)} />);

        const list = screen.getByRole('list', { name: '作品' });

        expect(within(list).queryAllByRole('link')).toHaveLength(0);
        expect(list.querySelectorAll('a')).toHaveLength(0);
    });

    test('タイトルは最大 2 行で省略され、title 属性で全文が見える', () => {
        const longTitle =
            'とても長いタイトルの作品が、どのように折り返されて表示されるのかを確かめるための作品タイトルです。'.repeat(
                4,
            );
        render(
            <StoryIndex
                {...makeStoryIndexProps([
                    makeStoryListItem({ id: 1, title: longTitle }),
                ])}
            />,
        );

        const title = screen.getByText(longTitle);

        expect(title).toHaveClass('line-clamp-2');
        expect(title).toHaveAttribute('title', longTitle);
    });
});
