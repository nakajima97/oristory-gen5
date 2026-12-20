import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { CreateStoryDialog } from '.';

const meta = {
    title: 'Story/CreateStoryDialog',
    component: CreateStoryDialog,
    args: {
        open: true,
        onOpenChange: fn(),
        title: '',
        onTitleChange: fn(),
        processing: false,
        onSubmit: fn(),
    },
} satisfies Meta<typeof CreateStoryDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function dialog() {
    return screen.getByRole('dialog', { name: '新しい作品' });
}

function titleInput() {
    return within(dialog()).getByRole('textbox', { name: 'タイトル' });
}

export const Empty: Story = {
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(titleInput()).toHaveValue('');
        await expect(titleInput()).not.toHaveAttribute('aria-invalid');
        await expect(titleInput()).not.toHaveAttribute('required');
        await expect(titleInput()).not.toHaveAttribute('maxlength');
        await waitFor(() => expect(titleInput()).toHaveFocus());

        await userEvent.type(titleInput(), 'あ');
        await expect(args.onTitleChange).toHaveBeenLastCalledWith('あ');

        await userEvent.click(
            within(dialog()).getByRole('button', { name: 'キャンセル' }),
        );
        await expect(args.onOpenChange).toHaveBeenCalledTimes(1);
        await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);

        await userEvent.click(
            within(dialog()).getByRole('button', { name: 'Close' }),
        );
        await expect(args.onOpenChange).toHaveBeenCalledTimes(2);
        await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);

        titleInput().focus();
        await userEvent.keyboard('{Escape}');
        await expect(args.onOpenChange).toHaveBeenCalledTimes(3);
        await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);

        await expect(args.onSubmit).not.toHaveBeenCalled();
    },
};

export const Filled: Story = {
    args: {
        title: '星降る街の記録',
    },
    play: async ({ args }) => {
        await expect(titleInput()).toHaveValue('星降る街の記録');

        const submit = within(dialog()).getByRole('button', { name: '作成' });

        await expect(submit).toBeEnabled();
        await userEvent.click(submit);
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);

        await userEvent.type(titleInput(), '{Enter}');
        await expect(args.onSubmit).toHaveBeenCalledTimes(2);
    },
};

export const RequiredError: Story = {
    args: {
        title: '　 ',
        error: 'タイトルを入力してください',
    },
    play: async ({ args }) => {
        await expect(titleInput()).toHaveValue(args.title);
        await expect(titleInput()).toHaveAttribute('aria-invalid', 'true');
        await expect(titleInput()).toHaveAccessibleDescription(
            'タイトルを入力してください',
        );
        await waitFor(() =>
            expect(
                within(dialog()).getByText('タイトルを入力してください'),
            ).toBeVisible(),
        );
    },
};

export const TooLongError: Story = {
    args: {
        title: 'あ'.repeat(101),
        error: 'タイトルは100文字以内で入力してください',
    },
    play: async ({ args }) => {
        await expect(titleInput()).toHaveValue(args.title);
        await expect(titleInput()).toHaveAttribute('aria-invalid', 'true');
        await expect(titleInput()).toHaveAccessibleDescription(
            'タイトルは100文字以内で入力してください',
        );
    },
};

export const Processing: Story = {
    args: {
        title: '星降る街の記録',
        processing: true,
    },
    play: async ({ args }) => {
        const submit = within(dialog()).getByRole('button', { name: '作成' });

        await expect(submit).toBeDisabled();

        await userEvent.type(titleInput(), '{Enter}');
        await expect(args.onSubmit).not.toHaveBeenCalled();

        await userEvent.click(
            within(dialog()).getByRole('button', { name: 'キャンセル' }),
        );
        await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    },
};
