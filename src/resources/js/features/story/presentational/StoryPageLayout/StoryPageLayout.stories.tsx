import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps } from 'react';
import { expect, within } from 'storybook/test';
import {
    expectFullWidth,
    expectNoPageOverflow,
    expectReadableWidth,
    expectStoryNavPosition,
} from '@/test/helpers/story-page-layout';
import { StoryPageLayout } from '.';

const meta = {
    title: 'Story/StoryPageLayout',
    component: StoryPageLayout,
    args: {
        backLink: { href: '/stories', label: '作品一覧に戻る' },
        navItems: [
            { label: 'いまのページ', href: '/current', current: true },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        storyTitle: '星降る街の記録',
        children: (
            <>
                <h1 className="text-xl font-medium">ページの見出し</h1>
                <div className="rounded-xl border bg-card p-6 text-sm">
                    ページの中身
                </div>
            </>
        ),
    },
} satisfies Meta<typeof StoryPageLayout>;

export default meta;

type Story = StoryObj<typeof meta>;

type Args = ComponentProps<typeof StoryPageLayout>;

async function expectFrame(canvasElement: HTMLElement, args: Args) {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole('navigation', { name: '作品内ナビ' });

    await expectStoryNavPosition(canvasElement);
    await expect(
        canvas.getByRole('link', { name: args.backLink.label }),
    ).toHaveAttribute('href', args.backLink.href);
    await expect(
        within(nav)
            .getAllByRole('link')
            .map((link) => link.getAttribute('href')),
    ).toEqual(args.navItems.map((item) => item.href));
    await expect(canvas.getByText(args.storyTitle ?? '')).toBeVisible();
    await expect(canvas.getByText('ページの中身')).toBeVisible();
    await expectNoPageOverflow(canvasElement);
}

async function expectNavAboveContent(canvasElement: HTMLElement) {
    const canvas = within(canvasElement);

    await expect(
        canvas
            .getByRole('navigation', { name: '作品内ナビ' })
            .getBoundingClientRect().bottom,
    ).toBeLessThanOrEqual(canvas.getByRole('main').getBoundingClientRect().top);
}

export const WideScreen: Story = {
    globals: { viewport: { value: 'wide' } },
    play: async ({ args, canvasElement }) => {
        const main = within(canvasElement).getByRole('main');

        await expectFrame(canvasElement, args);
        await expectReadableWidth(main);
    },
};

export const WideScreenWithWideContent: Story = {
    args: { wide: true },
    globals: { viewport: { value: 'wide' } },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);

        await expectFrame(canvasElement, args);
        await expectFullWidth(canvasElement, canvas.getByRole('main'));
        await expectFullWidth(canvasElement, canvas.getByText('ページの中身'));
        await expectReadableWidth(canvas.getByText(args.storyTitle ?? ''));
    },
};

export const Mobile: Story = {
    globals: { viewport: { value: 'mobile1' } },
    play: async ({ args, canvasElement }) => {
        await expectFrame(canvasElement, args);
        await expectNavAboveContent(canvasElement);
    },
};

export const MobileWithLongStoryTitle: Story = {
    args: { storyTitle: 'あ'.repeat(100) },
    globals: { viewport: { value: 'mobile1' } },
    play: async ({ args, canvasElement }) => {
        const storyTitle = within(canvasElement).getByText(
            args.storyTitle ?? '',
        );

        await expectFrame(canvasElement, args);
        await expectNavAboveContent(canvasElement);
        await expect(storyTitle.scrollWidth).toBeLessThanOrEqual(
            storyTitle.clientWidth,
        );
        await expect(storyTitle.scrollHeight).toBeLessThanOrEqual(
            storyTitle.clientHeight,
        );
    },
};
