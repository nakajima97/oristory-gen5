import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { MotifDeleteDialog } from '.';

const meta = {
    title: 'Motif/MotifDeleteDialog',
    component: MotifDeleteDialog,
    args: {
        open: true,
        motifName: '星屑',
        processing: false,
        onCancel: fn(),
        onConfirm: fn(),
    },
} satisfies Meta<typeof MotifDeleteDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Open: Story = {};

export const LongName: Story = {
    args: { motifName: 'a'.repeat(100) },
};

export const Processing: Story = {
    args: { processing: true },
};
