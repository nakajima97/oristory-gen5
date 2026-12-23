import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDetailPage } from '.';

const meta = {
    title: 'Story/StoryDetailPage',
    component: StoryDetailPage,
    args: {
        story: { title: '星降る街の記録', updatedAt: '2026/12/20 18:05' },
        storiesHref: '/stories',
        navItems: [],
    },
} satisfies Meta<typeof StoryDetailPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongTitle: Story = {
    args: {
        story: { title: 'あ'.repeat(100), updatedAt: '2026/12/20 18:05' },
    },
};

export const LongUnbrokenTitle: Story = {
    args: {
        story: { title: 'W'.repeat(100), updatedAt: '2026/12/20 18:05' },
    },
};

const navItems = [
    { label: 'テーマ', href: '/stories/1/theme', current: false },
    { label: '登場人物', href: '/stories/1/characters', current: false },
    { label: '構成', href: '/stories/1/structure', current: false },
];

export const WithNavItems: Story = {
    args: { navItems },
};

export const LongTitleWithNavItems: Story = {
    args: {
        story: { title: 'W'.repeat(100), updatedAt: '2026/12/20 18:05' },
        navItems,
    },
};
