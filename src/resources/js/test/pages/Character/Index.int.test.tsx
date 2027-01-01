import { render, screen, within } from '@testing-library/react';
import { describe, expect, test, vi } from 'vite-plus/test';
import CharacterIndex from '@/pages/Character/Index';
import { expectCurrentNavItemIsCharacters } from '@/test/helpers/character-form';
import {
    charactersPath,
    makeCharacterIndexProps,
    makeEmptyCharacterIndexProps,
} from '@/test/helpers/characters';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return {
        ...actual,
        Head: ({ title }: { title?: string }) => (
            <div data-testid="head-title">{title}</div>
        ),
    };
});

describe.each([
    { state: '登場人物がいるとき', props: makeCharacterIndexProps() },
    { state: '登場人物が 0 件のとき', props: makeEmptyCharacterIndexProps() },
])('登場人物の一覧ページの表示（$state）', ({ props }) => {
    test('見出し（h1）は「登場人物」で、作品のタイトルも表示される', () => {
        render(<CharacterIndex {...props} />);

        expect(
            screen.getByRole('heading', { level: 1, name: '登場人物' }),
        ).toBeInTheDocument();
        expect(screen.getByText('星降る街の記録')).toBeInTheDocument();
    });

    test('タブのタイトルに「登場人物 - 星降る街の記録」が渡される', () => {
        render(<CharacterIndex {...props} />);

        expect(screen.getByTestId('head-title').textContent).toBe(
            '登場人物 - 星降る街の記録',
        );
    });

    test('作品内ナビに「登場人物」があり、「登場人物」だけが今いるページになる', () => {
        render(<CharacterIndex {...props} />);

        expectCurrentNavItemIsCharacters();
    });

    test('「作品一覧に戻る」の行き先は /stories で、「登場人物を追加」の行き先は追加ページ', () => {
        render(<CharacterIndex {...props} />);

        expect(
            screen.getByRole('link', { name: '作品一覧に戻る' }),
        ).toHaveAttribute('href', '/stories');
        expect(
            screen.getByRole('link', { name: '登場人物を追加' }),
        ).toHaveAttribute('href', `${charactersPath}/create`);
    });
});

describe('登場人物の一覧', () => {
    test('登場人物が渡された順に並び、それぞれの行き先はその人物の詳細', () => {
        render(<CharacterIndex {...makeCharacterIndexProps()} />);

        expect(
            within(screen.getByRole('list', { name: '登場人物' }))
                .getAllByRole('link')
                .map((link) => ({
                    name: link.textContent,
                    href: link.getAttribute('href'),
                })),
        ).toEqual([
            {
                name: '水瀬 澪',
                href: `${charactersPath}/C8vKp3TzRw6YnJ1bQx5Lg`,
            },
            {
                name: '灯台守',
                href: `${charactersPath}/n2HsDf7XeM9oUa4KiVt0B`,
            },
        ]);
    });

    test('登場人物が 0 件なら「まだ登場人物がいません」と表示される', () => {
        render(<CharacterIndex {...makeEmptyCharacterIndexProps()} />);

        expect(screen.getByText('まだ登場人物がいません')).toBeInTheDocument();
    });
});
