import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vite-plus/test';
import CharacterCreate from '@/pages/Character/Create';
import {
    backLinkName,
    describeCharacterForm,
    formValues,
    input,
    nameError,
    textFieldLabels,
} from '@/test/helpers/character-form';
import {
    charactersPath,
    makeCharacterCreateProps,
} from '@/test/helpers/characters';
import {
    expectOtherPage,
    openInertiaPage,
    settle,
} from '@/test/helpers/inertia-app';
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

const createPath = `${charactersPath}/create`;

function createPage(errors: Record<string, string> = {}) {
    return {
        component: 'Character/Create',
        url: createPath,
        props: { ...makeCharacterCreateProps(), errors },
    };
}

function open() {
    return openInertiaPage(createPage(), CharacterCreate);
}

function submitButton() {
    return screen.getByRole('button', { name: '追加' });
}

describeCharacterForm({
    heading: '登場人物の追加',
    submitLabel: '追加',
    request: { url: charactersPath, method: 'post' },
    open,
    errorPage: createPage,
});

test('10 項目の欄は、すべて空で始まる', async () => {
    await open();

    expect(formValues()).toEqual({
        name: '',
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
});

describeUnsavedChanges({
    url: createPath,
    open,
    textFields: textFieldLabels,
    backLinkName,
});

describe('追加の送信と確認のダイアログ', () => {
    test('送信しても、追加に成功して詳細へ移動しても、確認は出ない', async () => {
        const user = userEvent.setup();
        const page = await open();
        const showPath = `${charactersPath}/C8vKp3TzRw6YnJ1bQx5Lg`;

        await user.type(input('名前'), '灯台守');
        await user.click(submitButton());
        await settle();

        expect(queryLeaveDialog()).not.toBeInTheDocument();
        expect(page.requests()).toHaveLength(1);

        await page.respond({ url: showPath, props: { url: showPath } });

        await expectOtherPage(showPath);
        expect(queryLeaveDialog()).not.toBeInTheDocument();
    });

    test('サーバーがエラーを返した後にページ内のリンクを押すと、確認が出る', async () => {
        const user = userEvent.setup();
        const page = await open();

        await user.type(input('性格'), '物静か');
        await user.click(submitButton());
        await page.respond(createPage({ name: nameError }));
        await screen.findByText(nameError);
        await user.click(backLink(backLinkName));

        expect(await findLeaveDialog()).toBeInTheDocument();
        expect(window.location.pathname).toBe(createPath);
    });
});
