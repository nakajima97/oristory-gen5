import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { StoryListPage } from '.';

const meta = {
    title: 'Story/StoryListPage',
    component: StoryListPage,
    args: {
        storyHref: (publicId) => `/stories/${publicId}`,
        onCreate: fn(),
        onLogout: fn(),
    },
} satisfies Meta<typeof StoryListPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        stories: [
            {
                publicId: 'q7RkZ2mWc9TbX4LpVn8Ys',
                title: '星降る街の記録',
                updatedAt: '2026/12/20 18:05',
            },
            {
                publicId: 'B3hNfJ6sUe1GdKw5QaMx0',
                title: '海辺の図書館',
                updatedAt: '2026/12/18 09:30',
            },
            {
                publicId: 't9PzCv4RyL7oHi2EgFb8D',
                title: '灰色の王国',
                updatedAt: '2026/11/02 23:59',
            },
        ],
    },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(
            canvas.getByRole('heading', { name: '作品一覧' }),
        ).toBeVisible();

        const list = canvas.getByRole('list', { name: '作品' });
        const rows = within(list).getAllByRole('listitem');

        await expect(rows).toHaveLength(args.stories.length);
        for (const [i, story] of args.stories.entries()) {
            await expect(rows[i]).toHaveTextContent(story.title);
            await expect(rows[i]).toHaveTextContent(
                `最終更新: ${story.updatedAt}`,
            );

            const links = within(rows[i]).getAllByRole('link');

            await expect(links).toHaveLength(1);
            await expect(links[0]).toHaveAttribute(
                'href',
                args.storyHref(story.publicId),
            );
            await expect(links[0].getBoundingClientRect().width).toBeCloseTo(
                rows[i].getBoundingClientRect().width,
                0,
            );
        }

        await userEvent.click(
            canvas.getByRole('button', { name: '新しい作品' }),
        );
        await expect(args.onCreate).toHaveBeenCalledTimes(1);
        await expect(args.onLogout).not.toHaveBeenCalled();

        await userEvent.click(
            canvas.getByRole('button', { name: 'ログアウト' }),
        );
        await expect(args.onLogout).toHaveBeenCalledTimes(1);
        await expect(args.onCreate).toHaveBeenCalledTimes(1);
    },
};

export const Empty: Story = {
    args: {
        stories: [],
    },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(canvas.getByText('作品がありません')).toBeVisible();
        await expect(
            canvas.queryByRole('list', { name: '作品' }),
        ).not.toBeInTheDocument();

        await userEvent.click(
            canvas.getByRole('button', { name: '新しい作品' }),
        );
        await expect(args.onCreate).toHaveBeenCalledTimes(1);
    },
};

const longTitle =
    'とても長いタイトルの作品が、どのように折り返されて表示されるのかを確かめるための作品タイトルです。'.repeat(
        4,
    );

export const LongTitle: Story = {
    args: {
        stories: [
            {
                publicId: 'q7RkZ2mWc9TbX4LpVn8Ys',
                title: longTitle,
                updatedAt: '2026/12/20 18:05',
            },
            {
                publicId: 'B3hNfJ6sUe1GdKw5QaMx0',
                title: '短い',
                updatedAt: '2026/12/18 09:30',
            },
        ],
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const title = canvas.getByText(longTitle);
        const style = getComputedStyle(title);
        const lineHeight = Number.parseFloat(style.lineHeight);

        await expect(title).toHaveAttribute('title', longTitle);
        await expect(title.scrollHeight).toBeGreaterThan(title.clientHeight);
        await expect(title.getBoundingClientRect().height).toBeLessThanOrEqual(
            lineHeight * 2 + 1,
        );
    },
};

export const Many: Story = {
    args: {
        stories: Array.from({ length: 30 }, (_, i) => ({
            publicId: `q7RkZ2mWc9TbX4LpVn8${String(i + 1).padStart(2, '0')}`,
            title: `作品 ${i + 1}`,
            updatedAt: `2026/12/${String(30 - i).padStart(2, '0')} 12:00`,
        })),
    },
    play: async ({ canvasElement }) => {
        const list = within(canvasElement).getByRole('list', { name: '作品' });

        await expect(within(list).getAllByRole('listitem')).toHaveLength(30);
    },
};
