import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import LocationEdit from '@/pages/Location/Edit';
import {
    expectOtherPage,
    openInertiaPage,
    settle,
} from '@/test/helpers/inertia-app';
import { makeLocationEditProps } from '@/test/helpers/locations';
import {
    asksBeforeUnload,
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

type Location = App.Data.Location.LocationData;

const locationsPath = '/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations';
const updatePath = `${locationsPath}/H4kTz8NqYb2WvJ6cRx1Pd`;
const editPath = `${updatePath}/edit`;
const nameError = '名前を入力してください';
const descriptionError = '説明は10,000文字以内で入力してください';

function editPage(
    location: Partial<Location> = {},
    errors: Record<string, string> = {},
) {
    return {
        component: 'Location/Edit',
        url: editPath,
        props: { ...makeLocationEditProps(location), errors },
    };
}

function open(location: Partial<Location> = {}) {
    return openInertiaPage(editPage(location), LocationEdit);
}

function nameInput() {
    return screen.getByRole('textbox', { name: '名前' });
}

function descriptionInput() {
    return screen.getByRole('textbox', { name: '説明' });
}

function submitButton() {
    return screen.getByRole('button', { name: '保存' });
}

describe('舞台の編集ページの表示', () => {
    test('見出し（h1）は「舞台の編集」で、作品のタイトルも表示される', async () => {
        await open();

        expect(
            screen.getByRole('heading', { level: 1, name: '舞台の編集' }),
        ).toBeInTheDocument();
        expect(screen.getByText('星降る街の記録')).toBeInTheDocument();
    });

    test('タブのタイトルに「舞台の編集 - 星降る街の記録」が渡される', async () => {
        await open();

        expect(screen.getByTestId('head-title').textContent).toBe(
            '舞台の編集 - 星降る街の記録',
        );
    });

    test('「名前」と「説明」に、保存済みの値が入っている', async () => {
        await open();

        expect(nameInput()).toHaveValue('湖畔の記録所');
        expect(descriptionInput()).toHaveValue(
            '湖に沈んだ町の縁に建つ石造りの建物。\n\n一階は閲覧室。',
        );
    });

    test('保存済みの説明が null なら、「説明」は空になり、そのまま移動しても確認は出ない', async () => {
        const user = userEvent.setup();
        await open({ description: null });

        expect(descriptionInput()).toHaveValue('');

        await user.click(backLink());

        await expectOtherPage(locationsPath);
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

describe('舞台の更新', () => {
    test('「保存」を押すと、入力した値が空白を削らずにそのまま /stories/{公開 ID}/locations/{公開 ID} へ PUT される', async () => {
        const user = userEvent.setup();
        const page = await open({ description: null });

        await user.clear(nameInput());
        await user.type(nameInput(), ' 灯台 ');
        await user.type(descriptionInput(), '　 一行目{Enter}{Enter}三行目 　');
        await user.click(submitButton());

        expect(page.requests()).toEqual([
            {
                url: updatePath,
                method: 'put',
                data: {
                    name: ' 灯台 ',
                    description: '　 一行目\n\n三行目 　',
                },
            },
        ]);
    });

    test('「名前」で Enter を押すと送信される', async () => {
        const user = userEvent.setup();
        const page = await open({ description: '前の説明' });

        await user.type(nameInput(), '{Enter}');

        expect(page.requests()).toEqual([
            {
                url: updatePath,
                method: 'put',
                data: { name: '湖畔の記録所', description: '前の説明' },
            },
        ]);
    });

    test('「説明」で Enter を押すと改行が入り、送信されない', async () => {
        const user = userEvent.setup();
        const page = await open({ description: '一行目' });

        await user.type(descriptionInput(), '{Enter}二行目');

        expect(descriptionInput()).toHaveValue('一行目\n二行目');
        expect(page.requests()).toEqual([]);
    });

    test('送信中は「保存」が押せず、重ねて押しても PUT は 1 回だけ', async () => {
        const user = userEvent.setup();
        const page = await open();

        await user.click(submitButton());

        expect(submitButton()).toBeDisabled();

        await user.click(submitButton());
        await user.type(nameInput(), '{Enter}');

        expect(page.requests()).toHaveLength(1);
    });

    test('サーバーがエラーを返すと、それぞれの欄にメッセージが付き、入力した値が残る', async () => {
        const user = userEvent.setup();
        const page = await open({ description: null });

        await user.clear(nameInput());
        await user.type(descriptionInput(), ' 書いた説明 ');
        await user.click(submitButton());
        await page.respond(
            editPage(
                { description: null },
                { name: nameError, description: descriptionError },
            ),
        );

        expect(await screen.findByText(nameError)).toBeVisible();
        expect(nameInput()).toHaveAttribute('aria-invalid', 'true');
        expect(nameInput()).toHaveAccessibleDescription(nameError);
        expect(nameInput()).toHaveValue('');
        expect(descriptionInput()).toHaveAttribute('aria-invalid', 'true');
        expect(descriptionInput()).toHaveAccessibleDescription(
            descriptionError,
        );
        expect(descriptionInput()).toHaveValue(' 書いた説明 ');
    });

    test('保存に成功すると、エラーは消え、サーバーが空白を削った値を返しても、欄の値は打ったまま残る', async () => {
        const user = userEvent.setup();
        const page = await open({ name: '灯台', description: null });

        await user.type(nameInput(), ' ');
        await user.type(descriptionInput(), ' 書いた説明 ');
        await user.click(submitButton());
        await page.respond(
            editPage(
                { name: '灯台', description: null },
                { description: descriptionError },
            ),
        );
        expect(await screen.findByText(descriptionError)).toBeVisible();

        await user.click(submitButton());
        await page.respond(
            editPage({ name: '灯台', description: '書いた説明' }),
        );

        await waitFor(() =>
            expect(
                screen.queryByText(descriptionError),
            ).not.toBeInTheDocument(),
        );
        await waitFor(() => expect(submitButton()).toBeEnabled());
        expect(descriptionInput()).not.toHaveAttribute('aria-invalid', 'true');
        expect(nameInput()).toHaveValue('灯台 ');
        expect(descriptionInput()).toHaveValue(' 書いた説明 ');
    });
});

describeUnsavedChanges({ url: editPath, open });

describe('保存の送信と確認のダイアログ', () => {
    /** 前後に空白のある説明を保存し、サーバーが空白を削った値を返したところまで進める */
    async function save(user: ReturnType<typeof userEvent.setup>) {
        const page = await open({ description: null });

        await user.type(descriptionInput(), ' 書いた説明 ');
        await user.click(submitButton());
        await settle();

        expect(queryLeaveDialog()).not.toBeInTheDocument();
        expect(page.requests()).toHaveLength(1);

        await page.respond(editPage({ description: '書いた説明' }));
        await waitFor(() => expect(submitButton()).toBeEnabled());

        expect(queryLeaveDialog()).not.toBeInTheDocument();
    }

    test('送信しても保存に成功しても確認は出ず、続けて打たなければ、リンクで移動しても確認は出ない', async () => {
        const user = userEvent.setup();
        await save(user);

        expect(asksBeforeUnload()).toBe(false);

        await user.click(backLink());

        await expectOtherPage(locationsPath);
        expect(queryLeaveDialog()).not.toBeInTheDocument();
    });

    test('保存に成功した後、続けて打たなければ、ブラウザの「戻る」でも確認は出ない', async () => {
        const user = userEvent.setup();
        await save(user);

        window.history.back();

        await expectOtherPage('/previous');
        expect(queryLeaveDialog()).not.toBeInTheDocument();
    });

    test('保存した後に続けて打つと未保存になり、最後に保存した値に戻すと未保存ではなくなる', async () => {
        const user = userEvent.setup();
        await save(user);

        await user.type(descriptionInput(), '追');
        expect(asksBeforeUnload()).toBe(true);
        await user.click(backLink());
        await findLeaveDialog();
        await user.click(screen.getByRole('button', { name: '入力に戻る' }));
        await waitFor(() => expect(queryLeaveDialog()).not.toBeInTheDocument());

        await user.type(descriptionInput(), '{Backspace}');
        expect(descriptionInput()).toHaveValue(' 書いた説明 ');
        expect(asksBeforeUnload()).toBe(false);
        await user.click(backLink());

        await expectOtherPage(locationsPath);
    });

    test('保存した後に、開いたときの値へ戻すと、未保存になる', async () => {
        const user = userEvent.setup();
        await save(user);

        await user.clear(descriptionInput());
        await user.click(backLink());

        expect(await findLeaveDialog()).toBeInTheDocument();
    });

    test('サーバーがエラーを返した後にページ内のリンクを押すと、確認が出る', async () => {
        const user = userEvent.setup();
        const page = await open();

        await user.clear(nameInput());
        await user.click(submitButton());
        await page.respond(editPage({}, { name: nameError }));
        await screen.findByText(nameError);
        await user.click(backLink());

        expect(await findLeaveDialog()).toBeInTheDocument();
        expect(window.location.pathname).toBe(editPath);
    });
});
