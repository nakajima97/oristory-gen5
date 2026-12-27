import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import EraShow from '@/pages/Era/Show';
import { makeEmptyEraShowProps, makeEraShowProps } from '@/test/helpers/eras';
import { controlRouterVisits } from '@/test/helpers/inertia';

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

const eraPath = '/stories/q7RkZ2mWc9TbX4LpVn8Ys/era';
const descriptionError = '説明は10,000文字以内で入力してください';

function descriptionInput() {
    return screen.getByRole('textbox', { name: '説明' });
}

function saveButton() {
    return screen.getByRole('button', { name: '保存' });
}

describe('時代背景ページの表示', () => {
    test('見出し（h1）は「時代背景」で、作品のタイトルも表示される', () => {
        render(<EraShow {...makeEraShowProps()} />);

        expect(
            screen.getByRole('heading', { level: 1, name: '時代背景' }),
        ).toBeInTheDocument();
        expect(screen.getByText('星降る街の記録')).toBeInTheDocument();
    });

    test('タブのタイトルに「時代背景 - 星降る街の記録」が渡される', () => {
        render(<EraShow {...makeEraShowProps()} />);

        expect(screen.getByTestId('head-title').textContent).toBe(
            '時代背景 - 星降る街の記録',
        );
    });

    test('「説明」の欄に、保存済みの値が入っている', () => {
        render(<EraShow {...makeEraShowProps()} />);

        expect(descriptionInput()).toHaveValue(
            '星が降った夜から三十年。\n\n電気は夜の二時間だけ通る。',
        );
    });

    test('保存済みの値が null なら、「説明」の欄は空になる', () => {
        render(<EraShow {...makeEmptyEraShowProps()} />);

        expect(descriptionInput()).toHaveValue('');
    });

    test('作品内ナビに「作品詳細」「テーマ」「時代背景」の順で並び、「時代背景」が今いるページになる', () => {
        render(<EraShow {...makeEraShowProps()} />);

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
                current: null,
            },
            { label: '時代背景', href: eraPath, current: 'page' },
        ]);
    });

    test('「作品一覧に戻る」の行き先は /stories', () => {
        render(<EraShow {...makeEraShowProps()} />);

        expect(
            screen.getByRole('link', { name: '作品一覧に戻る' }),
        ).toHaveAttribute('href', '/stories');
    });
});

describe('時代背景の保存', () => {
    test('「保存」を押すと、入力した値が空白を削らずにそのまま /stories/{公開 ID}/era へ PUT される', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<EraShow {...makeEmptyEraShowProps()} />);

        await user.type(descriptionInput(), '　 一行目{Enter}{Enter}三行目 　');
        await user.click(saveButton());

        expect(visits.sent()).toEqual([
            {
                url: eraPath,
                method: 'put',
                data: { description: '　 一行目\n\n三行目 　' },
            },
        ]);
    });

    test('書いてあった値を消して、空で送れる', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<EraShow {...makeEraShowProps()} />);

        await user.clear(descriptionInput());
        await user.click(saveButton());

        expect(visits.sent()).toEqual([
            { url: eraPath, method: 'put', data: { description: '' } },
        ]);
    });

    test('時代背景がまだ無いとき、何も書かずに送れる', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<EraShow {...makeEmptyEraShowProps()} />);

        await user.click(saveButton());

        expect(visits.sent()).toHaveLength(1);
        expect(visits.sent()[0]).toMatchObject({ url: eraPath, method: 'put' });
    });

    test('「説明」で Enter を押すと改行が入り、送信されない', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<EraShow {...makeEmptyEraShowProps()} />);

        await user.type(descriptionInput(), '一行目{Enter}二行目');

        expect(descriptionInput()).toHaveValue('一行目\n二行目');
        expect(visits.sent()).toHaveLength(0);
    });

    test('送信中は「保存」が押せず、重ねて押しても PUT は 1 回だけ', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<EraShow {...makeEraShowProps()} />);

        await user.click(saveButton());

        expect(saveButton()).toBeDisabled();

        await user.click(saveButton());

        expect(visits.sent()).toHaveLength(1);
    });

    test('サーバーがエラーを返すと、欄にメッセージが付いて aria-invalid になり、入力した値が残る', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<EraShow {...makeEmptyEraShowProps()} />);

        await user.type(descriptionInput(), ' 書いた説明 ');
        await user.click(saveButton());
        await visits.fail({ description: descriptionError });

        expect(screen.getByText(descriptionError)).toBeVisible();
        expect(descriptionInput()).toHaveAttribute('aria-invalid', 'true');
        expect(descriptionInput()).toHaveAccessibleDescription(
            descriptionError,
        );
        expect(descriptionInput()).toHaveValue(' 書いた説明 ');
    });

    test('保存に成功すると、エラーは消え、サーバーが空白を削った値を返しても、入力欄の値は打ったまま残る', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        const { rerender } = render(<EraShow {...makeEmptyEraShowProps()} />);

        await user.type(descriptionInput(), ' 書いた説明 ');
        await user.click(saveButton());
        await visits.fail({ description: descriptionError });

        expect(screen.getByText(descriptionError)).toBeVisible();

        await user.click(saveButton());
        await visits.succeed();
        rerender(
            <EraShow {...makeEraShowProps({ description: '書いた説明' })} />,
        );

        expect(visits.sent()).toHaveLength(2);
        expect(screen.queryByText(descriptionError)).not.toBeInTheDocument();
        expect(descriptionInput()).not.toHaveAttribute('aria-invalid', 'true');
        expect(descriptionInput()).toHaveValue(' 書いた説明 ');
    });
});
