import type { Meta, StoryObj } from '@storybook/react-vite';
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

export const WideScreen: Story = {
    globals: { viewport: { value: 'wide' } },
};

export const WideScreenWithWideContent: Story = {
    args: { wide: true },
    globals: { viewport: { value: 'wide' } },
};

export const Mobile: Story = {
    globals: { viewport: { value: 'mobile1' } },
};

export const MobileWithLongStoryTitle: Story = {
    args: { storyTitle: 'あ'.repeat(100) },
    globals: { viewport: { value: 'mobile1' } },
};
