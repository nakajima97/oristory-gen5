import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
    expectStoryNavPosition,
    expectStoryPageTabOrder,
} from '@/test/helpers/story-page-layout';
import { EraPage } from '.';

const meta = {
    title: 'Era/EraPage',
    component: EraPage,
    args: {
        storyTitle: '星降る街の記録',
        storiesHref: '/stories',
        navItems: [
            {
                label: '時代背景',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/era',
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        description: '',
        onDescriptionChange: fn(),
        errors: {},
        processing: false,
        onSubmit: fn(),
    },
} satisfies Meta<typeof EraPage>;

export default meta;

type Story = StoryObj<typeof meta>;

function fields(canvasElement: HTMLElement) {
    const canvas = within(canvasElement);

    return {
        description: canvas.getByRole('textbox', { name: '説明' }),
        save: canvas.getByRole('button', { name: '保存' }),
    };
}

const filled = {
    description:
        '星が降った夜から三十年。町の半分は湖になり、残った半分に人々が肩を寄せて暮らしている。\n\n電気は夜の二時間だけ通る。紙は貴重で、記録を残す仕事は町に認められた者だけに許されている。',
};

export const Empty: Story = {
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);
        await expectStoryPageTabOrder(canvasElement, '作品一覧に戻る');

        const canvas = within(canvasElement);
        const { description, save } = fields(canvasElement);

        await expect(
            canvas.getByRole('heading', { level: 1, name: '時代背景' }),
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

        await expect(description).toHaveValue('');
        await expect(description).not.toHaveAttribute('aria-invalid');
        await expect(description).not.toHaveAttribute('maxlength');

        await userEvent.type(description, 'あ');
        await expect(args.onDescriptionChange).toHaveBeenLastCalledWith('あ');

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
        await expect(fields(canvasElement).description).toHaveValue(
            args.description,
        );
    },
};

export const LongText: Story = {
    args: {
        storyTitle: 'あ'.repeat(100),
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

export const TooLongError: Story = {
    args: {
        description: 'あ'.repeat(10001),
        errors: {
            description: '説明は10,000文字以内で入力してください',
        },
    },
    play: async ({ args, canvasElement }) => {
        const { description } = fields(canvasElement);
        const message = args.errors.description ?? '';
        const error = within(canvasElement).getByText(message);

        await expect(description).toHaveValue(args.description);
        await expect(description).toHaveAttribute('aria-invalid', 'true');
        await expect(description).toHaveAccessibleDescription(message);
        await expect(error).toBeVisible();
        await expect(error.getBoundingClientRect().top).toBeGreaterThanOrEqual(
            description.getBoundingClientRect().bottom,
        );
    },
};

export const Processing: Story = {
    args: { ...filled, processing: true },
    play: async ({ canvasElement }) => {
        await expect(fields(canvasElement).save).toBeDisabled();
    },
};
