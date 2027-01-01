import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ReferenceDeleteDialog } from '.';

const meta = {
    title: 'Reference/ReferenceDeleteDialog',
    component: ReferenceDeleteDialog,
    args: {
        open: true,
        referenceTitle: '灯台守の記録',
        processing: false,
        onCancel: fn(),
        onConfirm: fn(),
    },
} satisfies Meta<typeof ReferenceDeleteDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Open: Story = {};

export const LongTitle: Story = {
    args: { referenceTitle: 'a'.repeat(255) },
};

export const Processing: Story = {
    args: { processing: true },
};
