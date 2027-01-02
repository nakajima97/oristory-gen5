import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { StructureDiscardDialog } from '.';

const meta = {
    title: 'Structure/StructureDiscardDialog',
    component: StructureDiscardDialog,
    args: {
        open: true,
        onStay: fn(),
        onDiscard: fn(),
    },
} satisfies Meta<typeof StructureDiscardDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Open: Story = {};
