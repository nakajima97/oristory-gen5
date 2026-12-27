import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { LeaveConfirmDialog } from '.';

const meta = {
    title: 'Location/LeaveConfirmDialog',
    component: LeaveConfirmDialog,
    args: {
        open: true,
        onStay: fn(),
        onLeave: fn(),
    },
} satisfies Meta<typeof LeaveConfirmDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Open: Story = {
    play: async ({ args }) => {
        const dialog = screen.getByRole('dialog', {
            name: '保存していない入力があります',
        });

        await waitFor(() => expect(dialog).toBeVisible());
        await expect(dialog).toHaveAccessibleDescription(
            'このまま移動すると、入力した内容は失われます。',
        );

        await userEvent.click(
            within(dialog).getByRole('button', { name: '入力に戻る' }),
        );
        await expect(args.onStay).toHaveBeenCalledTimes(1);

        await userEvent.click(
            within(dialog).getByRole('button', { name: 'Close' }),
        );
        await expect(args.onStay).toHaveBeenCalledTimes(2);

        await userEvent.keyboard('{Escape}');
        await expect(args.onStay).toHaveBeenCalledTimes(3);
        await expect(args.onLeave).not.toHaveBeenCalled();

        await userEvent.click(
            within(dialog).getByRole('button', { name: '保存せずに移動' }),
        );
        await expect(args.onLeave).toHaveBeenCalledTimes(1);
        await expect(args.onStay).toHaveBeenCalledTimes(3);
    },
};

export const Closed: Story = {
    args: { open: false },
    play: async () => {
        await expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    },
};
