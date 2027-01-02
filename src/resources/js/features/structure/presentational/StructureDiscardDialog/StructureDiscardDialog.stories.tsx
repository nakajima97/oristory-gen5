import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { StructureDiscardDialog } from '.';

const meta = {
    title: 'Structure/StructureDiscardDialog',
    component: StructureDiscardDialog,
    args: {
        open: true,
        onStay: fn(),
        onDiscard: fn(),
    },
} satisfies Meta<typeof StructureDiscardDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function dialog() {
    return screen.getByRole('dialog', { name: '保存していない入力があります' });
}

function button(name: string) {
    return within(dialog()).getByRole('button', { name });
}

export const Open: Story = {
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(dialog()).toHaveAccessibleDescription(
            'このまま閉じると、入力した内容は失われます。',
        );

        await userEvent.click(button('入力に戻る'));
        await expect(args.onStay).toHaveBeenCalledTimes(1);

        await userEvent.click(button('Close'));
        await expect(args.onStay).toHaveBeenCalledTimes(2);

        await userEvent.keyboard('{Escape}');
        await expect(args.onStay).toHaveBeenCalledTimes(3);
        await expect(args.onDiscard).not.toHaveBeenCalled();

        await userEvent.click(button('保存せずに閉じる'));
        await expect(args.onDiscard).toHaveBeenCalledTimes(1);
        await expect(args.onStay).toHaveBeenCalledTimes(3);
    },
};
