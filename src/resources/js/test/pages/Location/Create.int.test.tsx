import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import LocationCreate from '@/pages/Location/Create';
import {
    expectOtherPage,
    openInertiaPage,
    settle,
} from '@/test/helpers/inertia-app';
import { makeLocationCreateProps } from '@/test/helpers/locations';
import {
    backLink,
    describeUnsavedChanges,
    findLeaveDialog,
    queryLeaveDialog,
} from '@/test/helpers/unsaved-changes';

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

const locationsPath = '/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations';
const createPath = `${locationsPath}/create`;
const nameError = '名前を入力してください';
const descriptionError = '説明は10,000文字以内で入力してください';

function open() {
    return openInertiaPage(
        {
            component: 'Location/Create',
            url: createPath,
            props: makeLocationCreateProps(),
        },
        LocationCreate,
    );
}

function errorPage(errors: Record<string, string>) {
    return {
        component: 'Location/Create',
        url: createPath,
        props: { ...makeLocationCreateProps(), errors },
    };
}

function nameInput() {
    return screen.getByRole('textbox', { name: '名前' });
}

function descriptionInput() {
    return screen.getByRole('textbox', { name: '説明' });
}

function submitButton() {
    return screen.getByRole('button', { name: '登録' });
}

describe('舞台の登録ページの表示', () => {
    test('見出し（h1）は「舞台の登録」で、作品のタイトルも表示される', async () => {
        await open();

        expect(
            screen.getByRole('heading', { level: 1, name: '舞台の登録' }),
        ).toBeInTheDocument();
        expect(screen.getByText('星降る街の記録')).toBeInTheDocument();
    });

    test('タブのタイトルに「舞台の登録 - 星降る街の記録」が渡される', async () => {
        await open();

        expect(screen.getByTestId('head-title').textContent).toBe(
            '舞台の登録 - 星降る街の記録',
        );
    });

    test('「名前」と「説明」は空で始まる', async () => {
        await open();

        expect(nameInput()).toHaveValue('');
        expect(descriptionInput()).toHaveValue('');
    });

    test('作品内ナビは「舞台」だけが今いるページになり、「舞台一覧に戻る」の行き先は舞台の一覧', async () => {
        await open();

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
        expect(backLink()).toHaveAttribute('href', locationsPath);
    });
});

describe('舞台の登録', () => {
    test('「登録」を押すと、入力した値が空白を削らずにそのまま /stories/{公開 ID}/locations へ POST される', async () => {
        const user = userEvent.setup();
        const page = await open();

        await user.type(nameInput(), ' 灯台 ');
        await user.type(descriptionInput(), '　 一行目{Enter}{Enter}三行目 　');
        await user.click(submitButton());

        expect(page.requests()).toEqual([
            {
                url: locationsPath,
                method: 'post',
                data: {
                    name: ' 灯台 ',
                    description: '　 一行目\n\n三行目 　',
                },
            },
        ]);
    });

    test('「名前」で Enter を押すと送信される', async () => {
        const user = userEvent.setup();
        const page = await open();

        await user.type(nameInput(), '灯台{Enter}');

        expect(page.requests()).toEqual([
            {
                url: locationsPath,
                method: 'post',
                data: { name: '灯台', description: '' },
            },
        ]);
    });

    test('「説明」で Enter を押すと改行が入り、送信されない', async () => {
        const user = userEvent.setup();
        const page = await open();

        await user.type(descriptionInput(), '一行目{Enter}二行目');

        expect(descriptionInput()).toHaveValue('一行目\n二行目');
        expect(page.requests()).toEqual([]);
    });

    test('送信中は「登録」が押せず、重ねて押しても POST は 1 回だけ', async () => {
        const user = userEvent.setup();
        const page = await open();

        await user.type(nameInput(), '灯台');
        await user.click(submitButton());

        expect(submitButton()).toBeDisabled();

        await user.click(submitButton());
        await user.type(nameInput(), '{Enter}');

        expect(page.requests()).toHaveLength(1);
    });

    test('サーバーがエラーを返すと、それぞれの欄にメッセージが付き、入力した値が残る', async () => {
        const user = userEvent.setup();
        const page = await open();

        await user.type(nameInput(), '　 ');
        await user.type(descriptionInput(), ' 書いた説明 ');
        await user.click(submitButton());
        await page.respond(
            errorPage({ name: nameError, description: descriptionError }),
        );

        expect(await screen.findByText(nameError)).toBeVisible();
        expect(nameInput()).toHaveAttribute('aria-invalid', 'true');
        expect(nameInput()).toHaveAccessibleDescription(nameError);
        expect(nameInput()).toHaveValue('　 ');
        expect(descriptionInput()).toHaveAttribute('aria-invalid', 'true');
        expect(descriptionInput()).toHaveAccessibleDescription(
            descriptionError,
        );
        expect(descriptionInput()).toHaveValue(' 書いた説明 ');
    });
});

describeUnsavedChanges({ url: createPath, open });

describe('登録の送信と確認のダイアログ', () => {
    test('送信しても、登録に成功して一覧へ移動しても、確認は出ない', async () => {
        const user = userEvent.setup();
        const page = await open();

        await user.type(nameInput(), '灯台');
        await user.click(submitButton());
        await settle();

        expect(queryLeaveDialog()).not.toBeInTheDocument();
        expect(page.requests()).toHaveLength(1);

        await page.respond({
            url: locationsPath,
            props: { url: locationsPath },
        });

        await expectOtherPage(locationsPath);
        expect(queryLeaveDialog()).not.toBeInTheDocument();
    });

    test('サーバーがエラーを返した後にページ内のリンクを押すと、確認が出る', async () => {
        const user = userEvent.setup();
        const page = await open();

        await user.type(descriptionInput(), '書いた説明');
        await user.click(submitButton());
        await page.respond(errorPage({ name: nameError }));
        await screen.findByText(nameError);
        await user.click(backLink());

        expect(await findLeaveDialog()).toBeInTheDocument();
        expect(window.location.pathname).toBe(createPath);
    });
});
