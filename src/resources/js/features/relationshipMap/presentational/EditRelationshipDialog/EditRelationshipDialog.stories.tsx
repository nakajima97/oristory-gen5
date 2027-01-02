import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { EditRelationshipDialog } from '.';

const meta = {
    title: 'RelationshipMap/EditRelationshipDialog',
    component: EditRelationshipDialog,
    args: {
        open: true,
        sourceName: '犬',
        targetName: '猿',
        positionLabel: '力を合わせて戦う',
        currentLabel: '反発',
        label: '反発',
        onLabelChange: fn(),
        errors: {},
        processing: false,
        onSubmit: fn(),
        onEnd: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof EditRelationshipDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function dialog() {
    return screen.getByRole('dialog', { name: '犬 → 猿' });
}

function button(name: string) {
    return within(dialog()).getByRole('button', { name });
}

function labelInput() {
    return within(dialog()).getByRole('textbox', { name: '関係' });
}

function overlay() {
    const element = document.querySelector('[data-slot="dialog-overlay"]');

    if (!element) {
        throw new Error('モーダルの外側が無い');
    }

    return element;
}

/** 開いた直後。まだ何も変えていない */
export const Unchanged: Story = {
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(dialog()).toHaveAccessibleDescription(
            '「力を合わせて戦う」の変化として記録します。',
        );
        await expect(labelInput()).toHaveValue('反発');
        await expect(button('変更する')).toBeDisabled();

        await userEvent.type(labelInput(), '心');
        await expect(args.onLabelChange).toHaveBeenLastCalledWith('反発心');

        await userEvent.click(button('キャンセル'));
        await expect(args.onClose).toHaveBeenCalledTimes(1);

        await userEvent.click(button('Close'));
        await expect(args.onClose).toHaveBeenCalledTimes(2);

        await userEvent.keyboard('{Escape}');
        await expect(args.onClose).toHaveBeenCalledTimes(3);

        await userEvent.click(overlay());
        await expect(args.onClose).toHaveBeenCalledTimes(4);
        await expect(args.onEnd).not.toHaveBeenCalled();

        await userEvent.click(button('ここで関係を終える'));
        await expect(args.onEnd).toHaveBeenCalledTimes(1);
        await expect(args.onSubmit).not.toHaveBeenCalled();
        await expect(args.onClose).toHaveBeenCalledTimes(4);
    },
};

export const Changed: Story = {
    args: { label: '信頼' },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(labelInput()).toHaveValue('信頼');

        await userEvent.click(button('変更する'));
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);
        await expect(args.onEnd).not.toHaveBeenCalled();
        await expect(args.onClose).not.toHaveBeenCalled();
    },
};

export const WithError: Story = {
    args: { label: '', errors: { label: '関係を入力してください' } },
    play: async () => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(labelInput()).toBeInvalid();
        await expect(labelInput()).toHaveAccessibleDescription(
            '関係を入力してください',
        );
    },
};

export const LongText: Story = {
    args: {
        sourceName: 'a'.repeat(255),
        targetName: 'とても長い名前の人物'.repeat(25),
        positionLabel: 'とても長い概要のライン'.repeat(23),
        currentLabel: 'あ'.repeat(255),
        label: 'あ'.repeat(255),
    },
    play: async () => {
        const longDialog = screen.getByRole('dialog');

        await waitFor(() => expect(longDialog).toBeVisible());
        await expect(longDialog.scrollWidth).toBeLessThanOrEqual(
            longDialog.clientWidth,
        );
    },
};

export const Processing: Story = {
    args: { label: '信頼', processing: true },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(button('変更する')).toBeDisabled();
        await expect(button('ここで関係を終える')).toBeDisabled();
        await expect(button('キャンセル')).toBeDisabled();

        await userEvent.type(labelInput(), '{Enter}');
        await expect(args.onSubmit).not.toHaveBeenCalled();

        await userEvent.click(button('Close'));
        await userEvent.keyboard('{Escape}');
        await userEvent.click(overlay());
        await expect(args.onClose).not.toHaveBeenCalled();
    },
};
