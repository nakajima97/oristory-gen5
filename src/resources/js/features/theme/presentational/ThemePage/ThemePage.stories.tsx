import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
    expectReadableWidth,
    expectStoryNavPosition,
    expectStoryPageTabOrder,
} from '@/test/helpers/story-page-layout';
import { ThemePage } from '.';

const meta = {
    title: 'Theme/ThemePage',
    component: ThemePage,
    args: {
        storyTitle: '星降る街の記録',
        storiesHref: '/stories',
        navItems: [
            {
                label: 'テーマ',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/theme',
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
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

function fields(canvasElement: HTMLElement) {
    const canvas = within(canvasElement);

    return {
        summary: canvas.getByRole('textbox', { name: '一言でのまとめ' }),
        description: canvas.getByRole('textbox', { name: '詳しい説明' }),
        save: canvas.getByRole('button', { name: '保存' }),
    };
}

const filled = {
    summary: '失ったものは、語り継ぐことで形を変えて残る',
    description:
        '星が降った夜に町の半分を失った人々が、記録を残すことで立ち直っていく。\n\n忘れることは救いにもなるが、忘れられた側はどこへ行くのか。主人公は記録係として、覚えていたい人と忘れたい人の間に立つ。',
};

export const Empty: Story = {
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);
        await expectStoryPageTabOrder(canvasElement, '作品一覧に戻る');

        const canvas = within(canvasElement);
        const { summary, description, save } = fields(canvasElement);

        await expect(
            canvas.getByRole('heading', { level: 1, name: 'テーマ' }),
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

        for (const field of [summary, description]) {
            await expect(field).toHaveValue('');
            await expect(field).not.toHaveAttribute('aria-invalid');
            await expect(field).not.toHaveAttribute('maxlength');
        }

        await userEvent.type(summary, 'あ');
        await expect(args.onSummaryChange).toHaveBeenLastCalledWith('あ');

        await userEvent.type(description, 'い');
        await expect(args.onDescriptionChange).toHaveBeenLastCalledWith('い');

        await userEvent.type(description, '{Enter}');
        await expect(args.onDescriptionChange).toHaveBeenLastCalledWith('\n');
        await expect(args.onSubmit).not.toHaveBeenCalled();

        await userEvent.click(save);
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);
    },
};

export const Filled: Story = {
    args: filled,
    play: async ({ args, canvasElement }) => {
        const { summary, description, save } = fields(canvasElement);

        await expect(summary).toHaveValue(args.summary);
        await expect(description).toHaveValue(args.description);

        await userEvent.click(save);
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);

        await userEvent.type(summary, '{Enter}');
        await expect(args.onSubmit).toHaveBeenCalledTimes(2);
    },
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
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);

        const { description } = fields(canvasElement);
        const title = within(canvasElement).getByText(args.storyTitle);

        await expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
        await expect(title.scrollHeight).toBeLessThanOrEqual(
            title.clientHeight,
        );
        await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
            canvasElement.clientWidth,
        );

        await expect(description.getBoundingClientRect().height).toBeCloseTo(
            window.innerHeight * 0.6,
            0,
        );
        await expect(description.scrollHeight).toBeGreaterThan(
            description.clientHeight,
        );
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
    play: async ({ args, canvasElement }) => {
        const { summary, description } = fields(canvasElement);

        await expect(summary).toHaveValue(args.summary);
        await expect(description).toHaveValue(args.description);

        for (const { field, message } of [
            { field: summary, message: args.errors.summary ?? '' },
            { field: description, message: args.errors.description ?? '' },
        ]) {
            const error = within(canvasElement).getByText(message);

            await expect(field).toHaveAttribute('aria-invalid', 'true');
            await expect(field).toHaveAccessibleDescription(message);
            await expect(error).toBeVisible();
            await expect(
                error.getBoundingClientRect().top,
            ).toBeGreaterThanOrEqual(field.getBoundingClientRect().bottom);
        }
    },
};

export const Processing: Story = {
    args: { ...filled, processing: true },
    play: async ({ args, canvasElement }) => {
        const { summary, save } = fields(canvasElement);

        await expect(save).toBeDisabled();

        await userEvent.type(summary, '{Enter}');
        await expect(args.onSubmit).not.toHaveBeenCalled();
    },
};

export const WideScreen: Story = {
    args: filled,
    globals: { viewport: { value: 'wide' } },
    play: async ({ args, canvasElement }) => {
        const { summary, description } = fields(canvasElement);

        await expectStoryNavPosition(canvasElement);
        await expect(summary).toHaveValue(args.summary);
        await expect(description).toHaveValue(args.description);
        await expectReadableWidth(summary);
        await expectReadableWidth(description);
    },
};
