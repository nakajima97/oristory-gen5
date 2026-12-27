import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { MotifDiscardDialog } from '.';

const meta = {
    title: 'Motif/MotifDiscardDialog',
    component: MotifDiscardDialog,
    args: {
        open: true,
        onStay: fn(),
        onDiscard: fn(),
    },
} satisfies Meta<typeof MotifDiscardDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Open: Story = {};
