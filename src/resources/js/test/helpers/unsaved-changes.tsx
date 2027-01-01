import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test } from 'vite-plus/test';
import {
    expectOtherPage,
    type InertiaAppPage,
    settle,
} from '@/test/helpers/inertia-app';

const previousUrl = '/previous';
const dialogName = '保存していない入力があります';

function field(name: string) {
    return screen.getByRole('textbox', { name });
}

export function findLeaveDialog() {
    return screen.findByRole('dialog', { name: dialogName });
}

export function queryLeaveDialog() {
    return screen.queryByRole('dialog', { name: dialogName });
}

export function backLink(name = '舞台一覧に戻る') {
    return screen.getByRole('link', { name });
}

function otherNavLink() {
    const link = within(screen.getByRole('navigation', { name: '作品内ナビ' }))
        .getAllByRole('link')
        .find((candidate) => !candidate.hasAttribute('aria-current'));

    if (!link) {
        throw new Error('作品内ナビに、今いるページ以外のリンクがない');
    }

    return link;
}

function hrefOf(link: HTMLElement): string {
    return link.getAttribute('href') ?? '';
}

/** タブを閉じる・再読み込みするときに、ブラウザ標準の確認が出るか */
export function asksBeforeUnload(): boolean {
    const event = new Event('beforeunload', { cancelable: true });

    window.dispatchEvent(event);

    return event.defaultPrevented;
}

type Options = {
    url: string;
    open: () => Promise<InertiaAppPage>;
    /** 「名前」以外の欄 */
    textFields?: [string, ...string[]];
    backLinkName?: string;
};

/** 登録と編集で共通の、未保存の入力があるときの確認 */
export function describeUnsavedChanges({
    url,
    open,
    textFields = ['説明'],
    backLinkName,
}: Options): void {
    const [textField] = textFields;
    const pageBackLink = () => backLink(backLinkName);

    const expectToStay = async (values: { name: string; text: string }) => {
        await waitFor(() => expect(queryLeaveDialog()).not.toBeInTheDocument());
        await settle();
        expect(window.location.pathname).toBe(url);
        expect(field('名前')).toHaveValue(values.name);
        expect(field(textField)).toHaveValue(values.text);
    };

    const currentValues = () => ({
        name: (field('名前') as HTMLInputElement).value,
        text: (field(textField) as HTMLTextAreaElement).value,
    });

    describe('未保存の入力があるとき', () => {
        test.each(['名前', ...textFields])(
            '「%s」に打ってからページ内のリンクを押すと、移動せずに確認のダイアログが出る',
            async (name) => {
                const user = userEvent.setup();
                const page = await open();

                await user.type(field(name), '追記');
                await user.click(pageBackLink());

                expect(await findLeaveDialog()).toBeInTheDocument();
                await settle();
                expect(queryLeaveDialog()).toBeInTheDocument();
                expect(window.location.pathname).toBe(url);
                expect(page.requests()).toEqual([]);
            },
        );

        test.each([
            { how: '「入力に戻る」', button: '入力に戻る' },
            { how: '閉じるボタン', button: 'Close' },
            { how: 'Esc', button: null },
        ])(
            'ダイアログを $how で閉じると、ページに留まり、入力した値が残る',
            async ({ button }) => {
                const user = userEvent.setup();
                const page = await open();

                await user.type(field('名前'), '追記');
                await user.type(field(textField), '続き');
                const values = currentValues();
                await user.click(pageBackLink());
                const dialog = await findLeaveDialog();

                if (button === null) {
                    await user.keyboard('{Escape}');
                } else {
                    await user.click(
                        within(dialog).getByRole('button', { name: button }),
                    );
                }

                await expectToStay(values);
                expect(page.requests()).toEqual([]);
            },
        );

        test.each([
            { label: '戻るリンク', link: pageBackLink },
            { label: '作品内ナビのリンク', link: otherNavLink },
        ])(
            '$label を押して「保存せずに移動」を押すと、そのリンクの行き先へ移動する',
            async ({ link }) => {
                const user = userEvent.setup();
                const page = await open();

                await user.type(field('名前'), '追記');
                const href = hrefOf(link());
                await user.click(link());
                await findLeaveDialog();
                await user.click(
                    screen.getByRole('button', { name: '保存せずに移動' }),
                );

                await expectOtherPage(href);
                expect(queryLeaveDialog()).not.toBeInTheDocument();
                expect(page.requests()).toMatchObject([
                    { url: href, method: 'get' },
                ]);
            },
        );

        test('ブラウザの「戻る」でも同じダイアログが出て、「入力に戻る」なら URL も入力も元のまま', async () => {
            const user = userEvent.setup();
            await open();

            await user.type(field('名前'), '追記');
            await user.type(field(textField), '続き');
            const values = currentValues();
            window.history.back();
            await findLeaveDialog();
            await user.click(
                screen.getByRole('button', { name: '入力に戻る' }),
            );

            await expectToStay(values);
        });

        test('ブラウザの「戻る」で「入力に戻る」を選んだ後に、もう一度「戻る」を押しても、ダイアログが出る', async () => {
            const user = userEvent.setup();
            await open();

            await user.type(field('名前'), '追記');
            const values = currentValues();
            window.history.back();
            await findLeaveDialog();
            await user.click(
                screen.getByRole('button', { name: '入力に戻る' }),
            );
            await expectToStay(values);

            window.history.back();

            expect(await findLeaveDialog()).toBeInTheDocument();
        });

        test('ブラウザの「戻る」で「保存せずに移動」を押すと、前のページへ戻る', async () => {
            const user = userEvent.setup();
            await open();

            await user.type(field('名前'), '追記');
            window.history.back();
            await findLeaveDialog();
            await user.click(
                screen.getByRole('button', { name: '保存せずに移動' }),
            );

            await expectOtherPage(previousUrl);
            expect(queryLeaveDialog()).not.toBeInTheDocument();
        });

        test('タブを閉じる・再読み込みするときは、ブラウザ標準の確認が出る', async () => {
            const user = userEvent.setup();
            await open();

            await user.type(field(textField), '続き');

            expect(asksBeforeUnload()).toBe(true);
            expect(queryLeaveDialog()).not.toBeInTheDocument();
        });
    });

    describe.each([
        { state: '何も打っていない', edit: async () => {} },
        {
            state: '打ってから元の値に戻した',
            edit: async (user: ReturnType<typeof userEvent.setup>) => {
                await user.type(field('名前'), '追記');
                await user.type(field(textField), '続き');
                expect(asksBeforeUnload()).toBe(true);
                await user.type(field('名前'), '{Backspace}{Backspace}');
                await user.type(field(textField), '{Backspace}{Backspace}');
            },
        },
    ])('未保存の入力が無いとき（$state）', ({ edit }) => {
        test('ページ内のリンクを押すと、確認なしで移動する', async () => {
            const user = userEvent.setup();
            await open();

            await edit(user);
            const href = hrefOf(pageBackLink());
            await user.click(pageBackLink());

            await expectOtherPage(href);
            expect(queryLeaveDialog()).not.toBeInTheDocument();
        });

        test('ブラウザの「戻る」で、確認なしで前のページへ戻る', async () => {
            const user = userEvent.setup();
            await open();

            await edit(user);
            window.history.back();

            await expectOtherPage(previousUrl);
            expect(queryLeaveDialog()).not.toBeInTheDocument();
        });

        test('タブを閉じる・再読み込みするときに、ブラウザ標準の確認は出ない', async () => {
            const user = userEvent.setup();
            await open();

            await edit(user);

            expect(asksBeforeUnload()).toBe(false);
        });
    });
}
