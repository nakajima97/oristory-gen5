import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { EditStoryTitleDialog } from '.';

const meta = {
    title: 'Story/EditStoryTitleDialog',
    component: EditStoryTitleDialog,
    args: {
        open: true,
        title: '星降る街の記録',
        onTitleChange: fn(),
        processing: false,
        onSubmit: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof EditStoryTitleDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const RequiredError: Story = {
    args: {
        title: '',
        error: 'タイトルを入力してください',
    },
};

export const TooLongError: Story = {
    args: {
        title: 'あ'.repeat(101),
        error: 'タイトルは100文字以内で入力してください',
    },
};

export const Processing: Story = {
    args: {
        processing: true,
    },
};
