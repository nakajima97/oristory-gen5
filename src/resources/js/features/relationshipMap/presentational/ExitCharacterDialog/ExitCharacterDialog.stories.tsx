import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { ExitCharacterDialog } from '.';

const meta = {
    title: 'RelationshipMap/ExitCharacterDialog',
    component: ExitCharacterDialog,
    args: {
        open: true,
        characterName: 'おじいさん',
        positionLabel: '旅立ち',
        processing: false,
        onConfirm: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof ExitCharacterDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function dialog(characterName: string) {
    return screen.getByRole('dialog', { name: characterName });
}

function button(characterName: string, name: string) {
    return within(dialog(characterName)).getByRole('button', { name });
}

function overlay() {
    const element = document.querySelector('[data-slot="dialog-overlay"]');

    if (!element) {
        throw new Error('モーダルの外側が無い');
    }

    return element;
}

export const Default: Story = {
    play: async ({ args }) => {
        await waitFor(() => expect(dialog('おじいさん')).toBeVisible());
        await expect(dialog('おじいさん')).toHaveAccessibleDescription(
            '退場させると、「旅立ち」の変化として記録します。',
        );

        await userEvent.click(button('おじいさん', 'キャンセル'));
        await expect(args.onClose).toHaveBeenCalledTimes(1);

        await userEvent.click(button('おじいさん', 'Close'));
        await expect(args.onClose).toHaveBeenCalledTimes(2);

        await userEvent.keyboard('{Escape}');
        await expect(args.onClose).toHaveBeenCalledTimes(3);

        await userEvent.click(overlay());
        await expect(args.onClose).toHaveBeenCalledTimes(4);
        await expect(args.onConfirm).not.toHaveBeenCalled();

        await userEvent.click(button('おじいさん', 'ここで退場させる'));
        await expect(args.onConfirm).toHaveBeenCalledTimes(1);
        await expect(args.onClose).toHaveBeenCalledTimes(4);
    },
};

export const LongText: Story = {
    args: {
        characterName: 'a'.repeat(255),
        positionLabel: 'とても長い概要のライン'.repeat(23),
    },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.characterName)).toBeVisible());
        await expect(
            dialog(args.characterName).scrollWidth,
        ).toBeLessThanOrEqual(dialog(args.characterName).clientWidth);

        await userEvent.click(button(args.characterName, 'ここで退場させる'));
        await expect(args.onConfirm).toHaveBeenCalledTimes(1);
    },
};

export const Processing: Story = {
    args: { processing: true },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog('おじいさん')).toBeVisible());
        await expect(button('おじいさん', 'ここで退場させる')).toBeDisabled();
        await expect(button('おじいさん', 'キャンセル')).toBeDisabled();

        await userEvent.click(button('おじいさん', 'Close'));
        await userEvent.keyboard('{Escape}');
        await userEvent.click(overlay());
        await expect(args.onClose).not.toHaveBeenCalled();
        await expect(args.onConfirm).not.toHaveBeenCalled();
    },
};
