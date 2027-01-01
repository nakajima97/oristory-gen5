import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test } from 'vite-plus/test';
import { charactersPath } from '@/test/helpers/characters';
import type { InertiaAppPage } from '@/test/helpers/inertia-app';
import { backLink } from '@/test/helpers/unsaved-changes';

export const backLinkName = '登場人物一覧に戻る';
export const nameError = '名前を入力してください';

/** 名前以外の 9 項目。画面に並ぶ順 */
const textFields = [
    { key: 'ageAndAppearance', label: '年齢・外見' },
    { key: 'personality', label: '性格' },
    { key: 'goal', label: '目的' },
    { key: 'motivation', label: '動機' },
    { key: 'flaw', label: '欠点・弱点' },
    { key: 'secret', label: '秘密' },
    { key: 'backstory', label: '背景・過去' },
    { key: 'speechStyle', label: '口調' },
    { key: 'memo', label: '自由メモ' },
] as const;

const allFields = [{ key: 'name', label: '名前' }, ...textFields] as const;

export const textFieldLabels: [string, ...string[]] = [
    '年齢・外見',
    ...textFields.slice(1).map(({ label }) => label),
];

type Field = (typeof allFields)[number]['key'];

export function input(label: string) {
    return screen.getByRole<HTMLInputElement | HTMLTextAreaElement>('textbox', {
        name: label,
    });
}

/** 10 項目の欄に入っている値 */
export function formValues(): Record<Field, string> {
    return Object.fromEntries(
        allFields.map(({ key, label }) => [key, input(label).value]),
    ) as Record<Field, string>;
}

export function tooLongError(label: string): string {
    return `${label}は10,000文字以内で入力してください`;
}

export function expectCurrentNavItemIsCharacters(): void {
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
    ).toEqual([{ label: '登場人物', href: charactersPath, current: 'page' }]);
}

type Options = {
    heading: string;
    submitLabel: string;
    request: { url: string; method: string };
    open: () => Promise<InertiaAppPage>;
    /** サーバーがエラーを返したときに、リダイレクトをたどった先のページ */
    errorPage: (
        errors: Record<string, string>,
    ) => Parameters<InertiaAppPage['respond']>[0];
};

/** 追加と詳細で共通の、フォームの表示と送信 */
export function describeCharacterForm({
    heading,
    submitLabel,
    request,
    open,
    errorPage,
}: Options): void {
    const submitButton = () =>
        screen.getByRole('button', { name: submitLabel });

    describe('ページの表示', () => {
        test(`見出し（h1）は「${heading}」で、作品のタイトルも表示される`, async () => {
            await open();

            expect(
                screen.getByRole('heading', { level: 1, name: heading }),
            ).toBeInTheDocument();
            expect(screen.getByText('星降る街の記録')).toBeInTheDocument();
        });

        test(`タブのタイトルに「${heading} - 星降る街の記録」が渡される`, async () => {
            await open();

            expect(screen.getByTestId('head-title').textContent).toBe(
                `${heading} - 星降る街の記録`,
            );
        });

        test('作品内ナビは「登場人物」だけが今いるページになり、戻るリンクの行き先は登場人物の一覧', async () => {
            await open();

            expectCurrentNavItemIsCharacters();
            expect(backLink(backLinkName)).toHaveAttribute(
                'href',
                charactersPath,
            );
        });
    });

    describe('送信', () => {
        test(`「${submitLabel}」を押すと、10 項目の値が空白を削らずにそのまま送られる`, async () => {
            const user = userEvent.setup();
            const page = await open();

            for (const { label } of allFields) {
                await user.clear(input(label));
            }

            await user.type(input('名前'), ' 灯台守 ');

            for (const { label } of textFields) {
                await user.type(
                    input(label),
                    `　 ${label}{Enter}{Enter}続き 　`,
                );
            }

            await user.click(submitButton());

            expect(page.requests()).toEqual([
                {
                    ...request,
                    data: {
                        name: ' 灯台守 ',
                        ...Object.fromEntries(
                            textFields.map(({ key, label }) => [
                                key,
                                `　 ${label}\n\n続き 　`,
                            ]),
                        ),
                    },
                },
            ]);
        });

        test('「名前」で Enter を押すと送信される', async () => {
            const user = userEvent.setup();
            const page = await open();

            await user.type(input('名前'), '追記{Enter}');

            expect(page.requests()).toEqual([
                { ...request, data: formValues() },
            ]);
        });

        test.each(textFields)(
            '「$label」で Enter を押すと改行が入り、送信されない',
            async ({ label }) => {
                const user = userEvent.setup();
                const page = await open();

                await user.clear(input(label));
                await user.type(input(label), '一行目{Enter}二行目');

                expect(input(label)).toHaveValue('一行目\n二行目');
                expect(page.requests()).toEqual([]);
            },
        );

        test('送信中に重ねて押しても、送信は 1 回だけ', async () => {
            const user = userEvent.setup();
            const page = await open();

            await user.type(input('名前'), '追記');
            await user.click(submitButton());

            expect(submitButton()).toBeDisabled();

            await user.click(submitButton());
            await user.type(input('名前'), '{Enter}');

            expect(page.requests()).toHaveLength(1);
        });

        test('サーバーがエラーを返すと、それぞれの欄にメッセージが付き、入力した値が残る', async () => {
            const user = userEvent.setup();
            const page = await open();
            const errors = {
                name: nameError,
                ...Object.fromEntries(
                    textFields.map(({ key, label }) => [
                        key,
                        tooLongError(label),
                    ]),
                ),
            };

            await user.clear(input('名前'));
            await user.type(input('名前'), '　 ');

            for (const { label } of textFields) {
                await user.type(input(label), ' 追記 ');
            }

            const values = formValues();
            await user.click(submitButton());
            await page.respond(errorPage(errors));

            expect(await screen.findByText(nameError)).toBeVisible();

            for (const { label } of allFields) {
                const message =
                    label === '名前' ? nameError : tooLongError(label);

                expect(input(label)).toHaveAttribute('aria-invalid', 'true');
                expect(input(label)).toHaveAccessibleDescription(
                    expect.stringContaining(message),
                );
            }

            expect(formValues()).toEqual(values);
        });

        test.each([
            { invalid: ['自由メモ'], top: '自由メモ' },
            { invalid: ['自由メモ', '目的', '秘密'], top: '目的' },
            { invalid: ['自由メモ', '年齢・外見', '名前'], top: '名前' },
        ])(
            'エラーのある欄が $invalid なら、一番上の「$top」にフォーカスが移り、送り直してまたエラーになったときも移る',
            async ({ invalid, top }) => {
                const user = userEvent.setup();
                const page = await open();
                const errors = Object.fromEntries(
                    invalid.map((label) => [
                        allFields.find((field) => field.label === label)?.key,
                        label === '名前' ? nameError : tooLongError(label),
                    ]),
                );

                await user.type(input('名前'), '追記');

                for (let i = 0; i < 2; i++) {
                    await user.click(submitButton());
                    expect(input(top)).not.toHaveFocus();
                    await page.respond(errorPage(errors));
                    await waitFor(() => expect(input(top)).toHaveFocus());
                }
            },
        );
    });
}
