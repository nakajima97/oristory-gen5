import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ThemePage } from '.';

const meta = {
    title: 'Theme/ThemePage',
    component: ThemePage,
    args: {
        storyTitle: '星降る街の記録',
        storiesHref: '/stories',
        navItems: [
            { label: '作品詳細', href: '/stories/1', current: false },
            { label: 'テーマ', href: '/stories/1/theme', current: true },
        ],
        summary: '',
        onSummaryChange: fn(),
        description: '',
        onDescriptionChange: fn(),
        errors: {},
        processing: false,
        onSubmit: fn(),
    },
} satisfies Meta<typeof ThemePage>;

export default meta;

type Story = StoryObj<typeof meta>;

const filled = {
    summary: '失ったものは、語り継ぐことで形を変えて残る',
    description:
        '星が降った夜に町の半分を失った人々が、記録を残すことで立ち直っていく。\n\n忘れることは救いにもなるが、忘れられた側はどこへ行くのか。主人公は記録係として、覚えていたい人と忘れたい人の間に立つ。',
};

export const Empty: Story = {};

export const Filled: Story = {
    args: filled,
};

export const LongText: Story = {
    args: {
        storyTitle: 'あ'.repeat(100),
        summary: 'い'.repeat(100),
        description:
            `${'長い説明を書いたときの見え方を確かめる文章です。'.repeat(8)}\n\n`
                .repeat(50)
                .trim(),
    },
};

export const TooLongErrors: Story = {
    args: {
        summary: 'あ'.repeat(101),
        description: 'あ'.repeat(10001),
        errors: {
            summary: '一言でのまとめは100文字以内で入力してください',
            description: '詳しい説明は10,000文字以内で入力してください',
        },
    },
};

export const Processing: Story = {
    args: { ...filled, processing: true },
};
