import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { CreateStoryDialog } from '.';

const meta = {
    title: 'Story/CreateStoryDialog',
    component: CreateStoryDialog,
    args: {
        open: true,
        onOpenChange: fn(),
        title: '',
        onTitleChange: fn(),
        processing: false,
        onSubmit: fn(),
    },
} satisfies Meta<typeof CreateStoryDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Filled: Story = {
    args: {
        title: '星降る街の記録',
    },
};

export const RequiredError: Story = {
    args: {
        title: '　 ',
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
        title: '星降る街の記録',
        processing: true,
    },
};
