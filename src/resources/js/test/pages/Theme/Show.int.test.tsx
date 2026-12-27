import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import ThemeShow from '@/pages/Theme/Show';
import { controlRouterVisits } from '@/test/helpers/inertia';
import {
    makeEmptyThemeShowProps,
    makeThemeShowProps,
} from '@/test/helpers/themes';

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

const summaryError = '一言でのまとめは100文字以内で入力してください';
const descriptionError = '詳しい説明は10,000文字以内で入力してください';

function summaryInput() {
    return screen.getByRole('textbox', { name: '一言でのまとめ' });
}

function descriptionInput() {
    return screen.getByRole('textbox', { name: '詳しい説明' });
}

function saveButton() {
    return screen.getByRole('button', { name: '保存' });
}

describe('テーマページの表示', () => {
    test('見出し（h1）は「テーマ」で、作品のタイトルも表示される', () => {
        render(<ThemeShow {...makeThemeShowProps()} />);

        expect(
            screen.getByRole('heading', { level: 1, name: 'テーマ' }),
        ).toBeInTheDocument();
        expect(screen.getByText('星降る街の記録')).toBeInTheDocument();
    });

    test('タブのタイトルに「テーマ - 星降る街の記録」が渡される', () => {
        render(<ThemeShow {...makeThemeShowProps()} />);

        expect(screen.getByTestId('head-title').textContent).toBe(
            'テーマ - 星降る街の記録',
        );
    });

    test('2 つの欄に、保存済みの値が入っている', () => {
        render(<ThemeShow {...makeThemeShowProps()} />);

        expect(summaryInput()).toHaveValue('語り継ぐことで残る');
        expect(descriptionInput()).toHaveValue(
            '星が降った夜の話。\n\n記録係の話。',
        );
    });

    test('保存済みの値が null なら、2 つの欄は空になる', () => {
        render(<ThemeShow {...makeEmptyThemeShowProps()} />);

        expect(summaryInput()).toHaveValue('');
        expect(descriptionInput()).toHaveValue('');
    });

    test('作品内ナビに「作品詳細」「テーマ」「時代背景」の順で並び、「テーマ」が今いるページになる', () => {
        render(<ThemeShow {...makeThemeShowProps()} />);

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
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys',
                current: null,
            },
            {
                label: 'テーマ',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/theme',
                current: 'page',
            },
            {
                label: '時代背景',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/era',
                current: null,
            },
        ]);
    });

    test('「作品一覧に戻る」の行き先は /stories', () => {
        render(<ThemeShow {...makeThemeShowProps()} />);

        expect(
            screen.getByRole('link', { name: '作品一覧に戻る' }),
        ).toHaveAttribute('href', '/stories');
    });
});

describe('テーマの保存', () => {
    test('「保存」を押すと、入力した値が空白を削らずにそのまま /stories/{公開 ID}/theme へ PUT される', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<ThemeShow {...makeEmptyThemeShowProps()} />);

        await user.type(summaryInput(), '　 語り継ぐこと ');
        await user.type(descriptionInput(), ' 一行目{Enter}{Enter}三行目　');
        await user.click(saveButton());

        expect(visits.sent()).toEqual([
            {
                url: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/theme',
                method: 'put',
                data: {
                    summary: '　 語り継ぐこと ',
                    description: ' 一行目\n\n三行目　',
                },
            },
        ]);
    });

    test('書いてあった値を両方とも消して、空で送れる', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<ThemeShow {...makeThemeShowProps()} />);

        await user.clear(summaryInput());
        await user.clear(descriptionInput());
        await user.click(saveButton());

        expect(visits.sent()).toEqual([
            {
                url: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/theme',
                method: 'put',
                data: { summary: '', description: '' },
            },
        ]);
    });

    test('テーマがまだ無いとき、何も書かずに送れる', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<ThemeShow {...makeEmptyThemeShowProps()} />);

        await user.click(saveButton());

        expect(visits.sent()).toHaveLength(1);
        expect(visits.sent()[0]).toMatchObject({
            url: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/theme',
            method: 'put',
        });
    });

    test('「一言でのまとめ」で Enter を押すと、1 回 PUT される', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<ThemeShow {...makeThemeShowProps()} />);

        await user.clear(summaryInput());
        await user.type(summaryInput(), '待つこと{Enter}');

        expect(visits.sent()).toEqual([
            {
                url: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/theme',
                method: 'put',
                data: {
                    summary: '待つこと',
                    description: '星が降った夜の話。\n\n記録係の話。',
                },
            },
        ]);
    });

    test('「詳しい説明」で Enter を押すと改行が入り、送信されない', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<ThemeShow {...makeEmptyThemeShowProps()} />);

        await user.type(descriptionInput(), '一行目{Enter}二行目');

        expect(descriptionInput()).toHaveValue('一行目\n二行目');
        expect(visits.sent()).toHaveLength(0);
    });

    test('送信中は「保存」が押せず、「保存」や Enter を重ねても PUT は 1 回だけ', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<ThemeShow {...makeThemeShowProps()} />);

        await user.click(saveButton());

        expect(saveButton()).toBeDisabled();

        await user.click(saveButton());
        await user.type(summaryInput(), '{Enter}');

        expect(visits.sent()).toHaveLength(1);
    });

    test.each([
        {
            label: '一言でのまとめ',
            field: 'summary',
            message: summaryError,
            invalid: summaryInput,
            valid: descriptionInput,
        },
        {
            label: '詳しい説明',
            field: 'description',
            message: descriptionError,
            invalid: descriptionInput,
            valid: summaryInput,
        },
    ])(
        'サーバーが「$label」のエラーを返すと、その欄にだけメッセージが出て、2 項目とも入力した値が残る',
        async ({ field, message, invalid, valid }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<ThemeShow {...makeEmptyThemeShowProps()} />);

            await user.type(summaryInput(), ' 書いたまとめ ');
            await user.type(descriptionInput(), ' 書いた説明 ');
            await user.click(saveButton());
            await visits.fail({ [field]: message });

            expect(screen.getByText(message)).toBeVisible();
            expect(invalid()).toHaveAttribute('aria-invalid', 'true');
            expect(invalid()).toHaveAccessibleDescription(message);
            expect(valid()).not.toHaveAttribute('aria-invalid', 'true');
            expect(summaryInput()).toHaveValue(' 書いたまとめ ');
            expect(descriptionInput()).toHaveValue(' 書いた説明 ');
        },
    );

    test('保存に成功すると、エラーは消え、サーバーが空白を削った値を返しても、入力欄の値は打ったまま残る', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        const { rerender } = render(
            <ThemeShow {...makeEmptyThemeShowProps()} />,
        );

        await user.type(summaryInput(), ' 書いたまとめ ');
        await user.type(descriptionInput(), ' 書いた説明 ');
        await user.click(saveButton());
        await visits.fail({
            summary: summaryError,
            description: descriptionError,
        });

        expect(screen.getByText(summaryError)).toBeVisible();
        expect(screen.getByText(descriptionError)).toBeVisible();

        await user.click(saveButton());
        await visits.succeed();
        rerender(
            <ThemeShow
                {...makeThemeShowProps({
                    summary: '書いたまとめ',
                    description: '書いた説明',
                })}
            />,
        );

        expect(visits.sent()).toHaveLength(2);
        expect(screen.queryByText(summaryError)).not.toBeInTheDocument();
        expect(screen.queryByText(descriptionError)).not.toBeInTheDocument();
        expect(summaryInput()).not.toHaveAttribute('aria-invalid', 'true');
        expect(descriptionInput()).not.toHaveAttribute('aria-invalid', 'true');
        expect(summaryInput()).toHaveValue(' 書いたまとめ ');
        expect(descriptionInput()).toHaveValue(' 書いた説明 ');
    });
});
