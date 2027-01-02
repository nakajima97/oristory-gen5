import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
    expectStoryNavPosition,
    expectStoryPageTabOrder,
} from '@/test/helpers/story-page-layout';
import { MotifListPage } from '.';

const meta = {
    title: 'Motif/MotifListPage',
    component: MotifListPage,
    args: {
        storyTitle: '星降る街の記録',
        storiesHref: '/stories',
        navItems: [
            {
                label: 'モチーフ',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/motifs',
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        onAdd: fn(),
        onSelect: fn(),
    },
} satisfies Meta<typeof MotifListPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        motifs: [
            { publicId: 'K8vMd3XqTf6RzN1sLb5Yw', name: '星屑' },
            { publicId: 'e2HgPu7JcW9aQx4VoZk0B', name: '消えかけの灯り' },
            { publicId: 'S5nRt1CyEi8DmU6jGf3Lp', name: '余白のある紙' },
        ],
    },
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);
        await expectStoryPageTabOrder(canvasElement, '作品一覧に戻る');

        const canvas = within(canvasElement);

        await expect(
            canvas.getByRole('heading', { level: 1, name: 'モチーフ' }),
        ).toBeVisible();
        await expect(canvas.getByText(args.storyTitle)).toBeVisible();
        await expect(
            canvas.getByRole('link', { name: '作品一覧に戻る' }),
        ).toHaveAttribute('href', args.storiesHref);
        await expect(
            within(canvas.getByRole('navigation', { name: '作品内ナビ' }))
                .getAllByRole('link')
                .map((link) => link.getAttribute('href')),
        ).toEqual(args.navItems.map((item) => item.href));

        const names = within(
            canvas.getByRole('list', { name: 'モチーフ' }),
        ).getAllByRole('button');

        await expect(names.map((name) => name.textContent)).toEqual(
            args.motifs.map((motif) => motif.name),
        );

        for (const [i, motif] of args.motifs.entries()) {
            await userEvent.click(names[i]);
            await expect(args.onSelect).toHaveBeenCalledTimes(i + 1);
            await expect(args.onSelect).toHaveBeenLastCalledWith(
                motif.publicId,
            );
        }

        await expect(args.onAdd).not.toHaveBeenCalled();
        await userEvent.click(
            canvas.getByRole('button', { name: 'モチーフを追加' }),
        );
        await expect(args.onAdd).toHaveBeenCalledTimes(1);
    },
};

export const Empty: Story = {
    args: {
        motifs: [],
    },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(
            canvas.getByText('まだモチーフがありません'),
        ).toBeVisible();
        await expect(
            canvas.queryByRole('list', { name: 'モチーフ' }),
        ).not.toBeInTheDocument();

        await userEvent.click(
            canvas.getByRole('button', { name: 'モチーフを追加' }),
        );
        await expect(args.onAdd).toHaveBeenCalledTimes(1);
    },
};

export const LongText: Story = {
    args: {
        storyTitle: 'あ'.repeat(100),
        motifs: [
            {
                publicId: 'K8vMd3XqTf6RzN1sLb5Yw',
                name: 'とても長い名前の題材'.repeat(10),
            },
            { publicId: 'e2HgPu7JcW9aQx4VoZk0B', name: 'a'.repeat(100) },
        ],
    },
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);

        for (const text of [
            args.storyTitle,
            ...args.motifs.map((motif) => motif.name),
        ]) {
            const element = within(canvasElement).getByText(text);

            await expect(element.scrollWidth).toBeLessThanOrEqual(
                element.clientWidth,
            );
            await expect(element.scrollHeight).toBeLessThanOrEqual(
                element.clientHeight,
            );
        }

        await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
            canvasElement.clientWidth,
        );
    },
};

export const Many: Story = {
    args: {
        motifs: Array.from({ length: 30 }, (_, i) => ({
            publicId: `K8vMd3XqTf6RzN1sLb5${String(i + 1).padStart(2, '0')}`,
            name: `モチーフ ${i + 1}`,
        })),
    },
    play: async ({ canvasElement }) => {
        await expectStoryNavPosition(canvasElement);

        const list = within(canvasElement).getByRole('list', {
            name: 'モチーフ',
        });

        await expect(within(list).getAllByRole('listitem')).toHaveLength(30);
    },
};
