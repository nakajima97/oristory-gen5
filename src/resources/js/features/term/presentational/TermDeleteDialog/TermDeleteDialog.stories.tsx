import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { TermDeleteDialog } from '.';

const meta = {
    title: 'Term/TermDeleteDialog',
    component: TermDeleteDialog,
    args: {
        open: true,
        termName: '灯守',
        processing: false,
        onCancel: fn(),
        onConfirm: fn(),
    },
} satisfies Meta<typeof TermDeleteDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function dialog() {
    return screen.getByRole('dialog', { name: '用語を削除しますか？' });
}

function button(name: string) {
    return within(dialog()).getByRole('button', { name });
}

export const Open: Story = {
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(dialog()).toHaveAccessibleDescription(
            '「灯守」を削除します。削除すると元に戻せません。',
        );

        await userEvent.click(button('キャンセル'));
        await expect(args.onCancel).toHaveBeenCalledTimes(1);

        await userEvent.click(button('Close'));
        await expect(args.onCancel).toHaveBeenCalledTimes(2);

        await userEvent.keyboard('{Escape}');
        await expect(args.onCancel).toHaveBeenCalledTimes(3);
        await expect(args.onConfirm).not.toHaveBeenCalled();

        await userEvent.click(button('削除する'));
        await expect(args.onConfirm).toHaveBeenCalledTimes(1);
        await expect(args.onCancel).toHaveBeenCalledTimes(3);
    },
};

export const LongName: Story = {
    args: { termName: 'a'.repeat(100) },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(
            within(dialog()).getByText(args.termName, { exact: false }),
        ).toBeVisible();
        await expect(dialog().scrollWidth).toBeLessThanOrEqual(
            dialog().clientWidth,
        );
    },
};

export const Processing: Story = {
    args: { processing: true },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(button('削除する')).toBeDisabled();
        await expect(button('キャンセル')).toBeDisabled();

        await userEvent.click(button('Close'));
        await userEvent.keyboard('{Escape}');
        await expect(args.onCancel).not.toHaveBeenCalled();
    },
};
