import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vite-plus/test';
import CharacterShow from '@/pages/Character/Show';
import {
    backLinkName,
    describeCharacterForm,
    formValues,
    input,
    nameError,
    textFieldLabels,
    tooLongError,
} from '@/test/helpers/character-form';
import {
    charactersPath,
    makeCharacterShowProps,
    makeNameOnlyCharacterShowProps,
} from '@/test/helpers/characters';
import {
    expectOtherPage,
    openInertiaPage,
    settle,
} from '@/test/helpers/inertia-app';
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

const showPath = `${charactersPath}/C8vKp3TzRw6YnJ1bQx5Lg`;

function showPage(
    props: App.Data.Character.CharacterShowPageData = makeCharacterShowProps(),
    errors: Record<string, string> = {},
) {
    return {
        component: 'Character/Show',
        url: showPath,
        props: { ...props, errors },
    };
}

function open(props?: App.Data.Character.CharacterShowPageData) {
    return openInertiaPage(showPage(props), CharacterShow);
}

function submitButton() {
    return screen.getByRole('button', { name: '保存' });
}

describeCharacterForm({
    heading: '登場人物の詳細',
    submitLabel: '保存',
    request: { url: showPath, method: 'put' },
    open,
    errorPage: (errors) => showPage(undefined, errors),
});

describe('保存済みの値', () => {
    test('10 項目の欄に、保存済みの値が入っている', async () => {
        const { publicId: _, ...saved } = makeCharacterShowProps().character;
        await open();

        expect(formValues()).toEqual(saved);
    });

    test('null の項目は空になり、そのまま移動しても確認は出ない', async () => {
        const user = userEvent.setup();
        await open(makeNameOnlyCharacterShowProps());

        expect(formValues()).toEqual({
            name: '灯台守',
            ageAndAppearance: '',
            personality: '',
            goal: '',
            motivation: '',
            flaw: '',
            secret: '',
            backstory: '',
            speechStyle: '',
            memo: '',
        });

        await user.click(backLink(backLinkName));

        await expectOtherPage(charactersPath);
    });
});

test('保存に成功すると、エラーは消え、サーバーが空白を削った値を返しても、欄の値は打ったまま残る', async () => {
    const user = userEvent.setup();
    const page = await open(makeNameOnlyCharacterShowProps());
    const error = tooLongError('性格');

    await user.type(input('名前'), ' ');
    await user.type(input('性格'), ' 物静か ');
    await user.click(submitButton());
    await page.respond(
        showPage(makeNameOnlyCharacterShowProps(), { personality: error }),
    );
    expect(await screen.findByText(error)).toBeVisible();

    await user.click(submitButton());
    await page.respond(
        showPage(
            makeCharacterShowProps({
                ...makeNameOnlyCharacterShowProps().character,
                personality: '物静か',
            }),
        ),
    );

    await waitFor(() =>
        expect(screen.queryByText(error)).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(submitButton()).toBeEnabled());
    expect(input('性格')).not.toHaveAttribute('aria-invalid', 'true');
    expect(input('名前')).toHaveValue('灯台守 ');
    expect(input('性格')).toHaveValue(' 物静か ');
});

describeUnsavedChanges({
    url: showPath,
    open,
    textFields: textFieldLabels,
    backLinkName,
});

describe('保存の送信と確認のダイアログ', () => {
    const savedProps = () => makeCharacterShowProps({ personality: '物静か' });

    /** 前後に空白のある性格を保存し、サーバーが空白を削った値を返したところまで進める */
    async function save(
        user: ReturnType<typeof userEvent.setup>,
        typeWhileSending = '',
    ) {
        const page = await open(makeCharacterShowProps({ personality: null }));

        await user.type(input('性格'), ' 物静か ');
        await user.click(submitButton());
        await settle();

        expect(queryLeaveDialog()).not.toBeInTheDocument();
        expect(page.requests()).toHaveLength(1);

        if (typeWhileSending !== '') {
            await user.type(input('性格'), typeWhileSending);
        }

        await page.respond(showPage(savedProps()));
        await waitFor(() => expect(submitButton()).toBeEnabled());

        expect(queryLeaveDialog()).not.toBeInTheDocument();
    }

    test('送信しても保存に成功しても確認は出ず、続けて打たなければ、リンクで移動しても確認は出ない', async () => {
        const user = userEvent.setup();
        await save(user);

        expect(asksBeforeUnload()).toBe(false);

        await user.click(backLink(backLinkName));

        await expectOtherPage(charactersPath);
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

        await user.type(input('性格'), '追');
        expect(asksBeforeUnload()).toBe(true);
        await user.click(backLink(backLinkName));
        await findLeaveDialog();
        await user.click(screen.getByRole('button', { name: '入力に戻る' }));
        await waitFor(() => expect(queryLeaveDialog()).not.toBeInTheDocument());

        await user.type(input('性格'), '{Backspace}');
        expect(input('性格')).toHaveValue(' 物静か ');
        expect(asksBeforeUnload()).toBe(false);
        await user.click(backLink(backLinkName));

        await expectOtherPage(charactersPath);
    });

    test('保存した後に、開いたときの値へ戻すと、未保存になる', async () => {
        const user = userEvent.setup();
        await save(user);

        await user.clear(input('性格'));
        await user.click(backLink(backLinkName));

        expect(await findLeaveDialog()).toBeInTheDocument();
    });

    test('送信中に打った入力は、保存に成功した後も未保存のまま残る', async () => {
        const user = userEvent.setup();
        await save(user, '追');

        expect(input('性格')).toHaveValue(' 物静か 追');
        expect(asksBeforeUnload()).toBe(true);
    });

    test('サーバーがエラーを返した後にページ内のリンクを押すと、確認が出る', async () => {
        const user = userEvent.setup();
        const page = await open();

        await user.clear(input('名前'));
        await user.click(submitButton());
        await page.respond(showPage(undefined, { name: nameError }));
        await screen.findByText(nameError);
        await user.click(backLink(backLinkName));

        expect(await findLeaveDialog()).toBeInTheDocument();
        expect(window.location.pathname).toBe(showPath);
    });
});
