import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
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

const checkedPublicIds = ['C4dOgPu7JcW9aQx4VoZk0', 'C5mOnKy7JcW9aQx4VoZk0'];

export const Unchecked: Story = {};

export const Checked: Story = {
    args: { checkedPublicIds },
};

export const Start: Story = {
    args: { positionLabel: '物語の始まり' },
};

export const ManyAndLong: Story = {
    args: {
        positionLabel: 'とても長い概要のライン'.repeat(23),
        characters: Array.from({ length: 30 }, (_, i) => ({
            publicId: `C8vMd3XqTf6RzN1sLb5${String(i).padStart(2, '0')}`,
            name: i === 1 ? 'a'.repeat(255) : `村人 ${i + 1}`,
        })),
    },
};

export const Processing: Story = {
    args: { checkedPublicIds, processing: true },
};
