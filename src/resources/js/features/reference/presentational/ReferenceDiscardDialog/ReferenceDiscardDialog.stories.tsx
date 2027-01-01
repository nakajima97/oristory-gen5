import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ReferenceDiscardDialog } from '.';

const meta = {
    title: 'Reference/ReferenceDiscardDialog',
    component: ReferenceDiscardDialog,
    args: {
        open: true,
        onStay: fn(),
        onDiscard: fn(),
    },
} satisfies Meta<typeof ReferenceDiscardDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Open: Story = {};
