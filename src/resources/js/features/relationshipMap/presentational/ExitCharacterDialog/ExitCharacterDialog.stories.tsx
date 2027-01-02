import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ExitCharacterDialog } from '.';

const meta = {
    title: 'RelationshipMap/ExitCharacterDialog',
    component: ExitCharacterDialog,
    args: {
        open: true,
        characterName: 'おじいさん',
        positionLabel: '旅立ち',
        processing: false,
        onConfirm: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof ExitCharacterDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongText: Story = {
    args: {
        characterName: 'a'.repeat(255),
        positionLabel: 'とても長い概要のライン'.repeat(23),
    },
};

export const Processing: Story = {
    args: { processing: true },
};
