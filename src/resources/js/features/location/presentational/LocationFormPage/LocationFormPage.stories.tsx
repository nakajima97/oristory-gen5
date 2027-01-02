import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
    expectStoryNavPosition,
    expectStoryPageTabOrder,
} from '@/test/helpers/story-page-layout';
import { LocationFormPage } from '.';

const meta = {
    title: 'Location/LocationFormPage',
    component: LocationFormPage,
    args: {
        heading: '舞台の登録',
        submitLabel: '登録',
        storyTitle: '星降る街の記録',
        locationsHref: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations',
        navItems: [
            {
                label: '舞台',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations',
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        name: '',
        onNameChange: fn(),
        description: '',
        onDescriptionChange: fn(),
        errors: {},
        processing: false,
        onSubmit: fn(),
    },
} satisfies Meta<typeof LocationFormPage>;

export default meta;

type Story = StoryObj<typeof meta>;

function fields(canvasElement: HTMLElement) {
    const canvas = within(canvasElement);

    return {
        name: canvas.getByRole('textbox', { name: '名前' }),
        description: canvas.getByRole('textbox', { name: '説明' }),
    };
}

const edit = {
    heading: '舞台の編集',
    submitLabel: '保存',
    name: '湖畔の記録所',
    description:
        '湖に沈んだ町の縁に建つ石造りの建物。\n\n一階は閲覧室で、二階に記録係が寝泊まりしている。',
};

export const Create: Story = {
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);
        await expectStoryPageTabOrder(canvasElement, '舞台一覧に戻る');

        const canvas = within(canvasElement);
        const { name, description } = fields(canvasElement);

        await expect(
            canvas.getByRole('heading', { level: 1, name: '舞台の登録' }),
        ).toBeVisible();
        await expect(canvas.getByText(args.storyTitle)).toBeVisible();
        await expect(
            canvas.getByRole('link', { name: '舞台一覧に戻る' }),
        ).toHaveAttribute('href', args.locationsHref);
        await expect(
            within(canvas.getByRole('navigation', { name: '作品内ナビ' }))
                .getAllByRole('link')
                .map((link) => link.getAttribute('href')),
        ).toEqual(args.navItems.map((item) => item.href));

        for (const field of [name, description]) {
            await expect(field).toHaveValue('');
            await expect(field).not.toHaveAttribute('aria-invalid');
            await expect(field).not.toHaveAttribute('maxlength');
        }

        await expect(name).toBeRequired();
        await expect(description).not.toBeRequired();

        await userEvent.type(name, 'あ');
        await expect(args.onNameChange).toHaveBeenLastCalledWith('あ');

        await userEvent.type(description, 'い');
        await expect(args.onDescriptionChange).toHaveBeenLastCalledWith('い');

        await userEvent.type(description, '{Enter}');
        await expect(args.onDescriptionChange).toHaveBeenLastCalledWith('\n');
        await expect(args.onSubmit).not.toHaveBeenCalled();

        await userEvent.click(canvas.getByRole('button', { name: '登録' }));
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);
    },
};

export const Edit: Story = {
    args: edit,
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);
        await expectStoryPageTabOrder(canvasElement, '舞台一覧に戻る');

        const canvas = within(canvasElement);
        const { name, description } = fields(canvasElement);

        await expect(
            canvas.getByRole('heading', { level: 1, name: '舞台の編集' }),
        ).toBeVisible();
        await expect(name).toHaveValue(args.name);
        await expect(description).toHaveValue(args.description);

        await userEvent.click(canvas.getByRole('button', { name: '保存' }));
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);

        await userEvent.type(name, '{Enter}');
        await expect(args.onSubmit).toHaveBeenCalledTimes(2);
    },
};

export const LongText: Story = {
    args: {
        ...edit,
        storyTitle: 'あ'.repeat(100),
        name: 'あ'.repeat(100),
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

export const RequiredError: Story = {
    args: {
        errors: { name: '名前を入力してください' },
    },
    play: async ({ canvasElement }) => {
        const { name, description } = fields(canvasElement);

        await expect(
            within(canvasElement).getByText('名前を入力してください'),
        ).toBeVisible();
        await expect(name).toHaveAttribute('aria-invalid', 'true');
        await expect(name).toHaveAccessibleDescription(
            '名前を入力してください',
        );
        await expect(description).not.toHaveAttribute('aria-invalid');
    },
};

export const TooLongError: Story = {
    args: {
        ...edit,
        name: 'あ'.repeat(101),
        description: 'あ'.repeat(10001),
        errors: {
            name: '名前は100文字以内で入力してください',
            description: '説明は10,000文字以内で入力してください',
        },
    },
    play: async ({ args, canvasElement }) => {
        const { name, description } = fields(canvasElement);

        await expect(name).toHaveValue(args.name);
        await expect(description).toHaveValue(args.description);

        for (const { field, message } of [
            { field: name, message: args.errors.name ?? '' },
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
    args: { ...edit, processing: true },
    play: async ({ args, canvasElement }) => {
        await expect(
            within(canvasElement).getByRole('button', { name: '保存' }),
        ).toBeDisabled();

        await userEvent.type(fields(canvasElement).name, '{Enter}');
        await expect(args.onSubmit).not.toHaveBeenCalled();
    },
};
