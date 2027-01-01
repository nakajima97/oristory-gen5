import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TermDiscardDialog } from '.';

const meta = {
    title: 'Term/TermDiscardDialog',
    component: TermDiscardDialog,
    args: {
        open: true,
        onStay: fn(),
        onDiscard: fn(),
    },
} satisfies Meta<typeof TermDiscardDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Open: Story = {};
