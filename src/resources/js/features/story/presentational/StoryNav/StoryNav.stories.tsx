import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { StoryNav } from '.';

const meta = {
    title: 'Story/StoryNav',
    component: StoryNav,
} satisfies Meta<typeof StoryNav>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        items: [
            { label: 'テーマ', href: '/stories/1/theme', current: false },
            {
                label: '登場人物',
                href: '/stories/1/characters',
                current: true,
            },
            { label: '構成', href: '/stories/1/structure', current: false },
        ],
    },
    play: async ({ args, canvasElement }) => {
        const nav = within(canvasElement).getByRole('navigation', {
            name: '作品内ナビ',
        });
        const links = within(nav).getAllByRole('link');

        await expect(links).toHaveLength(args.items.length);
        for (const [i, item] of args.items.entries()) {
            await expect(links[i]).toHaveTextContent(item.label);
            await expect(links[i]).toHaveAttribute('href', item.href);
        }

        await expect(links[0]).not.toHaveAttribute('aria-current');
        await expect(links[1]).toHaveAttribute('aria-current', 'page');
        await expect(links[2]).not.toHaveAttribute('aria-current');

        const other = getComputedStyle(links[0]);
        const current = getComputedStyle(links[1]);

        await expect(Number(current.fontWeight)).toBeGreaterThan(
            Number(other.fontWeight),
        );
        if (window.matchMedia('(min-width: 768px)').matches) {
            await expect(current.backgroundColor).not.toBe(
                other.backgroundColor,
            );
        } else {
            await expect(current.borderBottomColor).not.toBe(
                other.borderBottomColor,
            );
        }
    },
};

export const Many: Story = {
    args: {
        items: [
            'テーマ',
            'モチーフ',
            '時代背景',
            '舞台',
            '登場人物',
            '用語集',
            '参考文献',
            '構成',
            '相関図',
        ].map((label, i) => ({
            label,
            href: `/stories/1/item-${i + 1}`,
            current: false,
        })),
    },
    play: async ({ args, canvasElement }) => {
        const links = within(canvasElement).getAllByRole('link');

        await expect(links.map((link) => link.textContent)).toEqual(
            args.items.map((item) => item.label),
        );
        await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
            canvasElement.clientWidth,
        );
    },
};

export const Empty: Story = {
    args: {
        items: [],
    },
    play: async ({ canvasElement }) => {
        await expect(
            within(canvasElement).queryByRole('navigation'),
        ).not.toBeInTheDocument();
        await expect(
            within(canvasElement).queryByRole('list'),
        ).not.toBeInTheDocument();
    },
};
