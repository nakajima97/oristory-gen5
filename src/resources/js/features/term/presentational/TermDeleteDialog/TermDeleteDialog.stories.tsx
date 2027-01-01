import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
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

export const Open: Story = {};

export const LongName: Story = {
    args: { termName: 'a'.repeat(100) },
};

export const Processing: Story = {
    args: { processing: true },
};
