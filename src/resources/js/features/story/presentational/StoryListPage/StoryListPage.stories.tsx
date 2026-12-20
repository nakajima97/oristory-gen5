import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { StoryListPage } from '.';

const meta = {
    title: 'Story/StoryListPage',
    component: StoryListPage,
    args: {
        onLogout: fn(),
    },
} satisfies Meta<typeof StoryListPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        stories: [
            { id: 3, title: '星降る街の記録', updatedAt: '2026/12/20 18:05' },
            { id: 1, title: '海辺の図書館', updatedAt: '2026/12/18 09:30' },
            { id: 2, title: '灰色の王国', updatedAt: '2026/11/02 23:59' },
        ],
    },
};

export const Empty: Story = {
    args: {
        stories: [],
    },
};

export const LongTitle: Story = {
    args: {
        stories: [
            {
                id: 1,
                title: 'とても長いタイトルの作品が、どのように折り返されて表示されるのかを確かめるための作品タイトルです。'.repeat(
                    4,
                ),
                updatedAt: '2026/12/20 18:05',
            },
            { id: 2, title: '短い', updatedAt: '2026/12/18 09:30' },
        ],
    },
};

export const Many: Story = {
    args: {
        stories: Array.from({ length: 30 }, (_, i) => ({
            id: i + 1,
            title: `作品 ${i + 1}`,
            updatedAt: `2026/12/${String(30 - i).padStart(2, '0')} 12:00`,
        })),
    },
};
