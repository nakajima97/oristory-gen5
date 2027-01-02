import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { StoryDetailPage } from '.';

const meta = {
    title: 'Story/StoryDetailPage',
    component: StoryDetailPage,
    args: {
        story: {
            publicId: 'q7RkZ2mWc9TbX4LpVn8Ys',
            title: '星降る街の記録',
            updatedAt: '2026/12/20 18:05',
        },
        storiesHref: '/stories',
        navItems: [],
        onEditTitle: fn(),
    },
} satisfies Meta<typeof StoryDetailPage>;

export default meta;

type Story = StoryObj<typeof meta>;

async function expectFullTitle(canvasElement: HTMLElement, title: string) {
    const heading = within(canvasElement).getByRole('heading', { level: 1 });

    await expect(heading.textContent).toBe(title);
    await expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth);
    await expect(heading.scrollHeight).toBeLessThanOrEqual(
        heading.clientHeight,
    );
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
        canvasElement.clientWidth,
    );
}

async function expectNavPosition(canvasElement: HTMLElement) {
    const canvas = within(canvasElement);
    const nav = canvas
        .getByRole('navigation', { name: '作品内ナビ' })
        .getBoundingClientRect();
    const title = canvas
        .getByRole('heading', { level: 1 })
        .getBoundingClientRect();
    const updatedAt = canvas.getByText(/^最終更新: /).getBoundingClientRect();

    if (window.matchMedia('(min-width: 768px)').matches) {
        await expect(nav.right).toBeLessThanOrEqual(title.left);
        await expect(nav.right).toBeLessThanOrEqual(updatedAt.left);
    } else {
        await expect(nav.top).toBeGreaterThanOrEqual(updatedAt.bottom);
    }
}

export const Default: Story = {
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(
            canvas.getByRole('heading', { level: 1, name: args.story.title }),
        ).toBeVisible();
        await expect(
            canvas.getByText(`最終更新: ${args.story.updatedAt}`),
        ).toBeVisible();
        await expect(
            canvas.getByRole('link', { name: '作品一覧に戻る' }),
        ).toHaveAttribute('href', args.storiesHref);
        await expect(canvas.queryByRole('navigation')).not.toBeInTheDocument();

        await userEvent.click(
            canvas.getByRole('button', { name: 'タイトルを編集' }),
        );
        await expect(args.onEditTitle).toHaveBeenCalledTimes(1);
    },
};

export const LongTitle: Story = {
    args: {
        story: {
            publicId: 'q7RkZ2mWc9TbX4LpVn8Ys',
            title: 'あ'.repeat(100),
            updatedAt: '2026/12/20 18:05',
        },
    },
    play: async ({ args, canvasElement }) => {
        await expectFullTitle(canvasElement, args.story.title);
    },
};

export const LongUnbrokenTitle: Story = {
    args: {
        story: {
            publicId: 'q7RkZ2mWc9TbX4LpVn8Ys',
            title: 'W'.repeat(100),
            updatedAt: '2026/12/20 18:05',
        },
    },
    play: async ({ args, canvasElement }) => {
        await expectFullTitle(canvasElement, args.story.title);
    },
};

const navItems = [
    {
        label: '作品詳細',
        href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys',
        current: true,
    },
    { label: 'ほかのページ', href: '/other', current: false },
];

export const WithNavItems: Story = {
    args: { navItems },
    play: async ({ args, canvasElement }) => {
        const nav = within(canvasElement).getByRole('navigation', {
            name: '作品内ナビ',
        });

        await expect(
            within(nav)
                .getAllByRole('link')
                .map((link) => link.getAttribute('href')),
        ).toEqual(args.navItems.map((item) => item.href));
        await expectNavPosition(canvasElement);
    },
};

export const LongTitleWithNavItems: Story = {
    args: {
        story: {
            publicId: 'q7RkZ2mWc9TbX4LpVn8Ys',
            title: 'W'.repeat(100),
            updatedAt: '2026/12/20 18:05',
        },
        navItems,
    },
    play: async ({ args, canvasElement }) => {
        await expectFullTitle(canvasElement, args.story.title);
        await expectNavPosition(canvasElement);
    },
};
