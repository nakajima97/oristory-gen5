import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { EditStoryTitleDialog } from '.';

const meta = {
    title: 'Story/EditStoryTitleDialog',
    component: EditStoryTitleDialog,
    args: {
        open: true,
        title: '星降る街の記録',
        onTitleChange: fn(),
        processing: false,
        onSubmit: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof EditStoryTitleDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function dialog() {
    return screen.getByRole('dialog', { name: 'タイトルを編集' });
}

function titleInput() {
    return within(dialog()).getByRole('textbox', { name: 'タイトル' });
}

function button(name: string) {
    return within(dialog()).getByRole('button', { name });
}

function overlay() {
    const element = document.querySelector('[data-slot="dialog-overlay"]');

    if (!element) {
        throw new Error('ダイアログの外側が無い');
    }

    return element;
}

async function expectError(title: string, message: string) {
    await waitFor(() => expect(dialog()).toBeVisible());
    await expect(titleInput()).toHaveValue(title);
    await expect(titleInput()).toHaveAttribute('aria-invalid', 'true');
    await expect(titleInput()).toHaveAccessibleDescription(message);
    await waitFor(() =>
        expect(within(dialog()).getByText(message)).toBeVisible(),
    );
}

export const Default: Story = {
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(titleInput()).toHaveValue(args.title);
        await expect(titleInput()).not.toHaveAttribute('aria-invalid');
        await expect(titleInput()).not.toHaveAttribute('maxlength');
        await waitFor(() => expect(titleInput()).toHaveFocus());

        await userEvent.type(titleInput(), 'あ');
        await expect(args.onTitleChange).toHaveBeenLastCalledWith(
            `${args.title}あ`,
        );

        await userEvent.click(button('保存'));
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);

        await userEvent.type(titleInput(), '{Enter}');
        await expect(args.onSubmit).toHaveBeenCalledTimes(2);
        await expect(args.onClose).not.toHaveBeenCalled();

        await userEvent.click(button('キャンセル'));
        await expect(args.onClose).toHaveBeenCalledTimes(1);

        await userEvent.click(button('Close'));
        await expect(args.onClose).toHaveBeenCalledTimes(2);

        await userEvent.keyboard('{Escape}');
        await expect(args.onClose).toHaveBeenCalledTimes(3);

        await userEvent.click(overlay());
        await expect(args.onClose).toHaveBeenCalledTimes(4);
        await expect(args.onSubmit).toHaveBeenCalledTimes(2);
    },
};

export const RequiredError: Story = {
    args: {
        title: '',
        error: 'タイトルを入力してください',
    },
    play: async ({ args }) => {
        await expectError(args.title, 'タイトルを入力してください');
    },
};

export const TooLongError: Story = {
    args: {
        title: 'あ'.repeat(101),
        error: 'タイトルは100文字以内で入力してください',
    },
    play: async ({ args }) => {
        await expectError(
            args.title,
            'タイトルは100文字以内で入力してください',
        );
    },
};

export const Processing: Story = {
    args: {
        processing: true,
    },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(button('保存')).toBeDisabled();
        await expect(button('キャンセル')).toBeDisabled();

        await userEvent.type(titleInput(), '{Enter}');
        await expect(args.onSubmit).not.toHaveBeenCalled();

        await userEvent.click(button('Close'));
        await userEvent.keyboard('{Escape}');
        await userEvent.click(overlay());
        await expect(args.onClose).not.toHaveBeenCalled();
    },
};
