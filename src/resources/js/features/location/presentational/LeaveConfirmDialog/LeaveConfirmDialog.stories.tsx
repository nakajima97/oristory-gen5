import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { LeaveConfirmDialog } from '.';

const meta = {
    title: 'Location/LeaveConfirmDialog',
    component: LeaveConfirmDialog,
    args: {
        open: true,
        onStay: fn(),
        onLeave: fn(),
    },
} satisfies Meta<typeof LeaveConfirmDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Open: Story = {};

export const Closed: Story = {
    args: { open: false },
};
