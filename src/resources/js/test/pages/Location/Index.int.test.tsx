import { render, screen, within } from '@testing-library/react';
import { describe, expect, test, vi } from 'vite-plus/test';
import LocationIndex from '@/pages/Location/Index';
import {
    makeEmptyLocationIndexProps,
    makeLocationIndexProps,
} from '@/test/helpers/locations';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return {
        ...actual,
        Head: ({ title }: { title?: string }) => (
            <div data-testid="head-title">{title}</div>
        ),
    };
});

const locationsPath = '/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations';

describe.each([
    { state: '舞台があるとき', props: makeLocationIndexProps() },
    { state: '舞台が 0 件のとき', props: makeEmptyLocationIndexProps() },
])('舞台の一覧ページの表示（$state）', ({ props }) => {
    test('見出し（h1）は「舞台」で、作品のタイトルも表示される', () => {
        render(<LocationIndex {...props} />);

        expect(
            screen.getByRole('heading', { level: 1, name: '舞台' }),
        ).toBeInTheDocument();
        expect(screen.getByText('星降る街の記録')).toBeInTheDocument();
    });

    test('タブのタイトルに「舞台 - 星降る街の記録」が渡される', () => {
        render(<LocationIndex {...props} />);

        expect(screen.getByTestId('head-title').textContent).toBe(
            '舞台 - 星降る街の記録',
        );
    });

    test('作品内ナビに「舞台」があり、「舞台」だけが今いるページになる', () => {
        render(<LocationIndex {...props} />);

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
        ).toEqual([{ label: '舞台', href: locationsPath, current: 'page' }]);
    });

    test('「作品一覧に戻る」の行き先は /stories で、「舞台を登録」の行き先は登録ページ', () => {
        render(<LocationIndex {...props} />);

        expect(
            screen.getByRole('link', { name: '作品一覧に戻る' }),
        ).toHaveAttribute('href', '/stories');
        expect(
            screen.getByRole('link', { name: '舞台を登録' }),
        ).toHaveAttribute('href', `${locationsPath}/create`);
    });
});

describe('舞台の一覧', () => {
    test('舞台が渡された順に並び、それぞれの行き先はその舞台の編集ページ', () => {
        render(<LocationIndex {...makeLocationIndexProps()} />);

        expect(
            within(screen.getByRole('list', { name: '舞台' }))
                .getAllByRole('link')
                .map((link) => ({
                    name: link.textContent,
                    href: link.getAttribute('href'),
                })),
        ).toEqual([
            {
                name: '湖畔の記録所',
                href: `${locationsPath}/H4kTz8NqYb2WvJ6cRx1Pd/edit`,
            },
            {
                name: '灯台',
                href: `${locationsPath}/m3GsLf9XeU7oDa5KiVh0C/edit`,
            },
        ]);
    });

    test('舞台が 0 件なら「舞台がありません」と表示される', () => {
        render(<LocationIndex {...makeEmptyLocationIndexProps()} />);

        expect(screen.getByText('舞台がありません')).toBeInTheDocument();
    });
});
