import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import StoryShow from '@/pages/Story/Show';
import { spyRouterVisits } from '@/test/helpers/inertia';
import { makeStoryShowProps } from '@/test/helpers/stories';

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

describe('作品詳細ページ', () => {
    test('タイトルが見出し（h1）に、最終更新日時が「最終更新: 」に続けて表示される', () => {
        render(<StoryShow {...makeStoryShowProps()} />);

        expect(
            screen.getByRole('heading', { level: 1, name: '星降る街の記録' }),
        ).toBeInTheDocument();
        expect(
            screen.getByText('最終更新: 2026/12/20 18:05'),
        ).toBeInTheDocument();
    });

    test('ブラウザのタブのタイトルに、作品のタイトルが渡される', () => {
        render(
            <StoryShow {...makeStoryShowProps({ title: '海辺の図書館' })} />,
        );

        expect(screen.getByTestId('head-title').textContent).toBe(
            '海辺の図書館',
        );
    });

    test('100 文字のタイトルも省略されず、全文が表示される', () => {
        const longTitle = 'あいうえおかきくけこ'.repeat(10);
        render(<StoryShow {...makeStoryShowProps({ title: longTitle })} />);

        const heading = screen.getByRole('heading', { level: 1 });

        expect(heading.textContent).toBe(longTitle);
        expect(heading.className).not.toMatch(/line-clamp|truncate/);
    });

    test('「作品一覧に戻る」の行き先は /stories で、押すと /stories へ GET で移動する', async () => {
        const visits = spyRouterVisits();
        const user = userEvent.setup();
        render(<StoryShow {...makeStoryShowProps()} />);

        const link = screen.getByRole('link', { name: '作品一覧に戻る' });

        expect(link).toHaveAttribute('href', '/stories');

        await user.click(link);

        expect(visits()).toEqual([{ url: '/stories', method: 'get' }]);
    });

    test('作品内ナビに「作品詳細」「テーマ」「時代背景」の順で並び、「作品詳細」が今いるページになる', () => {
        render(
            <StoryShow
                {...makeStoryShowProps({ publicId: 'B3hNfJ6sUe1GdKw5QaMx0' })}
            />,
        );

        const links = within(
            screen.getByRole('navigation', { name: '作品内ナビ' }),
        ).getAllByRole('link');

        expect(
            links.map((link) => ({
                label: link.textContent,
                href: link.getAttribute('href'),
                current: link.getAttribute('aria-current'),
            })),
        ).toEqual([
            {
                label: '作品詳細',
                href: '/stories/B3hNfJ6sUe1GdKw5QaMx0',
                current: 'page',
            },
            {
                label: 'テーマ',
                href: '/stories/B3hNfJ6sUe1GdKw5QaMx0/theme',
                current: null,
            },
            {
                label: '時代背景',
                href: '/stories/B3hNfJ6sUe1GdKw5QaMx0/era',
                current: null,
            },
        ]);
    });
});
