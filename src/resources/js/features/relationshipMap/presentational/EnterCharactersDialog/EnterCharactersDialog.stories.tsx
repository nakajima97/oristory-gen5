import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { EnterCharactersDialog } from '.';

const meta = {
    title: 'RelationshipMap/EnterCharactersDialog',
    component: EnterCharactersDialog,
    args: {
        open: true,
        positionLabel: '仲間が増える',
        characters: [
            { publicId: 'C4dOgPu7JcW9aQx4VoZk0', name: '犬' },
            { publicId: 'C5mOnKy7JcW9aQx4VoZk0', name: '猿' },
            { publicId: 'C6kIjIu7JcW9aQx4VoZk0', name: '雉' },
            { publicId: 'C7oNiPu7JcW9aQx4VoZk0', name: '鬼' },
        ],
        checkedPublicIds: [],
        processing: false,
        onCheckedChange: fn(),
        onSubmit: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof EnterCharactersDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function dialog() {
    return screen.getByRole('dialog', { name: '人物を登場させる' });
}

function button(name: string) {
    return within(dialog()).getByRole('button', { name });
}

function checkboxes() {
    return within(
        within(dialog()).getByRole('list', { name: '登場させる人物' }),
    ).getAllByRole('checkbox');
}

function overlay() {
    const element = document.querySelector('[data-slot="dialog-overlay"]');

    if (!element) {
        throw new Error('モーダルの外側が無い');
    }

    return element;
}

async function expectDescription(positionLabel: string) {
    await waitFor(() => expect(dialog()).toBeVisible());
    await expect(dialog()).toHaveAccessibleDescription(
        `「${positionLabel}」の変化として記録します。`,
    );
}

const checkedPublicIds = ['C4dOgPu7JcW9aQx4VoZk0', 'C5mOnKy7JcW9aQx4VoZk0'];

export const Unchecked: Story = {
    play: async ({ args }) => {
        await expectDescription('仲間が増える');

        for (const [i, { name }] of args.characters.entries()) {
            await expect(checkboxes()[i]).toHaveAccessibleName(name);
            await expect(checkboxes()[i]).not.toBeChecked();
        }

        await expect(checkboxes()).toHaveLength(args.characters.length);
        await expect(button('登場させる')).toBeDisabled();

        await userEvent.click(within(dialog()).getByText('猿'));
        await expect(args.onCheckedChange).toHaveBeenCalledTimes(1);
        await expect(args.onCheckedChange).toHaveBeenLastCalledWith(
            'C5mOnKy7JcW9aQx4VoZk0',
            true,
        );

        await userEvent.click(button('キャンセル'));
        await expect(args.onClose).toHaveBeenCalledTimes(1);

        await userEvent.click(button('Close'));
        await expect(args.onClose).toHaveBeenCalledTimes(2);

        await userEvent.keyboard('{Escape}');
        await expect(args.onClose).toHaveBeenCalledTimes(3);

        await userEvent.click(overlay());
        await expect(args.onClose).toHaveBeenCalledTimes(4);
        await expect(args.onSubmit).not.toHaveBeenCalled();
    },
};

export const Checked: Story = {
    args: { checkedPublicIds },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());

        const [dog, monkey, pheasant, ogre] = checkboxes();

        await expect(dog).toBeChecked();
        await expect(monkey).toBeChecked();
        await expect(pheasant).not.toBeChecked();
        await expect(ogre).not.toBeChecked();

        await userEvent.click(dog);
        await expect(args.onCheckedChange).toHaveBeenLastCalledWith(
            'C4dOgPu7JcW9aQx4VoZk0',
            false,
        );

        await userEvent.click(button('登場させる'));
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);
        await expect(args.onClose).not.toHaveBeenCalled();
    },
};

export const Start: Story = {
    args: { positionLabel: '物語の始まり' },
    play: async () => {
        await expectDescription('物語の始まり');
    },
};

export const ManyAndLong: Story = {
    args: {
        positionLabel: 'とても長い概要のライン'.repeat(23),
        characters: Array.from({ length: 30 }, (_, i) => ({
            publicId: `C8vMd3XqTf6RzN1sLb5${String(i).padStart(2, '0')}`,
            name: i === 1 ? 'a'.repeat(255) : `村人 ${i + 1}`,
        })),
    },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(checkboxes()).toHaveLength(30);
        await expect(dialog().scrollWidth).toBeLessThanOrEqual(
            dialog().clientWidth,
        );

        await userEvent.click(within(dialog()).getByText('村人 30'));
        await expect(args.onCheckedChange).toHaveBeenLastCalledWith(
            args.characters[29].publicId,
            true,
        );
    },
};

export const Processing: Story = {
    args: { checkedPublicIds, processing: true },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(button('登場させる')).toBeDisabled();
        await expect(button('キャンセル')).toBeDisabled();

        for (const checkbox of checkboxes()) {
            await expect(checkbox).toBeDisabled();
        }

        await userEvent.click(button('Close'));
        await userEvent.keyboard('{Escape}');
        await userEvent.click(overlay());
        await expect(args.onClose).not.toHaveBeenCalled();
        await expect(args.onSubmit).not.toHaveBeenCalled();
    },
};
