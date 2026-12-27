import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { MotifFormDialog } from '.';

const create = {
    heading: 'モチーフを追加',
    submitLabel: '追加',
    name: '',
    description: '',
};

const detail = {
    heading: 'モチーフの詳細',
    submitLabel: '保存',
    name: '星屑',
    description:
        '星が降った夜に町へ散った、光る欠片。\n\n失われたものがまだどこかに残っていることを表す。',
    onDelete: fn(),
};

const meta = {
    title: 'Motif/MotifFormDialog',
    component: MotifFormDialog,
    args: {
        ...create,
        open: true,
        onNameChange: fn(),
        onDescriptionChange: fn(),
        errors: {},
        processing: false,
        onSubmit: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof MotifFormDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function dialog(heading: string) {
    return screen.getByRole('dialog', { name: heading });
}

function button(heading: string, name: string) {
    return within(dialog(heading)).getByRole('button', { name });
}

function fields(heading: string) {
    return {
        name: within(dialog(heading)).getByRole('textbox', { name: '名前' }),
        description: within(dialog(heading)).getByRole('textbox', {
            name: '説明',
        }),
    };
}

function overlay() {
    const element = document.querySelector('[data-slot="dialog-overlay"]');

    if (!element) {
        throw new Error('モーダルの外側が無い');
    }

    return element;
}

export const Create: Story = {
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.heading)).toBeVisible());

        const { name, description } = fields(args.heading);

        for (const field of [name, description]) {
            await expect(field).toHaveValue('');
            await expect(field).not.toHaveAttribute('aria-invalid');
            await expect(field).not.toHaveAttribute('maxlength');
        }

        await waitFor(() => expect(name).toHaveFocus());
        await expect(
            within(dialog(args.heading)).queryByRole('button', {
                name: '削除',
            }),
        ).not.toBeInTheDocument();

        await userEvent.type(name, 'あ');
        await expect(args.onNameChange).toHaveBeenLastCalledWith('あ');

        await userEvent.type(description, 'い');
        await expect(args.onDescriptionChange).toHaveBeenLastCalledWith('い');

        await userEvent.type(description, '{Enter}');
        await expect(args.onDescriptionChange).toHaveBeenLastCalledWith('\n');
        await expect(args.onSubmit).not.toHaveBeenCalled();

        await userEvent.click(button(args.heading, args.submitLabel));
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);

        await userEvent.type(name, '{Enter}');
        await expect(args.onSubmit).toHaveBeenCalledTimes(2);
        await expect(args.onClose).not.toHaveBeenCalled();

        await userEvent.click(button(args.heading, 'キャンセル'));
        await expect(args.onClose).toHaveBeenCalledTimes(1);

        await userEvent.click(button(args.heading, 'Close'));
        await expect(args.onClose).toHaveBeenCalledTimes(2);

        await userEvent.keyboard('{Escape}');
        await expect(args.onClose).toHaveBeenCalledTimes(3);

        await userEvent.click(overlay());
        await expect(args.onClose).toHaveBeenCalledTimes(4);
        await expect(args.onSubmit).toHaveBeenCalledTimes(2);
    },
};

export const Detail: Story = {
    args: detail,
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.heading)).toBeVisible());

        const { name, description } = fields(args.heading);

        await expect(name).toHaveValue(args.name);
        await expect(description).toHaveValue(args.description);

        await userEvent.click(button(args.heading, args.submitLabel));
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);
        await expect(args.onDelete).not.toHaveBeenCalled();

        await userEvent.click(button(args.heading, '削除'));
        await expect(args.onDelete).toHaveBeenCalledTimes(1);
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);
        await expect(args.onClose).not.toHaveBeenCalled();
    },
};

export const LongText: Story = {
    args: {
        ...detail,
        name: 'とても長い名前の題材'.repeat(10),
        description:
            `${'長い説明を書いたときの見え方を確かめる文章です。'.repeat(8)}\n\n`
                .repeat(50)
                .trim(),
    },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.heading)).toBeVisible());

        const content = dialog(args.heading);
        const { description } = fields(args.heading);

        await expect(content.scrollWidth).toBeLessThanOrEqual(
            content.clientWidth,
        );
        await expect(content.offsetHeight).toBeLessThanOrEqual(
            window.innerHeight,
        );
        await expect(description.offsetHeight).toBeLessThanOrEqual(
            Math.ceil(window.innerHeight * 0.4),
        );
        await expect(description.scrollHeight).toBeGreaterThan(
            description.clientHeight,
        );
    },
};

export const RequiredError: Story = {
    args: {
        name: '　 ',
        errors: { name: '名前を入力してください' },
    },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.heading)).toBeVisible());

        const { name, description } = fields(args.heading);

        await expect(name).toHaveValue(args.name);
        await expect(name).toHaveAttribute('aria-invalid', 'true');
        await expect(name).toHaveAccessibleDescription(
            '名前を入力してください',
        );
        await expect(description).not.toHaveAttribute('aria-invalid');
    },
};

export const TooLongError: Story = {
    args: {
        ...detail,
        name: 'あ'.repeat(101),
        description: 'あ'.repeat(10001),
        errors: {
            name: '名前は100文字以内で入力してください',
            description: '説明は10,000文字以内で入力してください',
        },
    },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.heading)).toBeVisible());

        const { name, description } = fields(args.heading);

        for (const { field, value, message } of [
            {
                field: name,
                value: args.name,
                message: '名前は100文字以内で入力してください',
            },
            {
                field: description,
                value: args.description,
                message: '説明は10,000文字以内で入力してください',
            },
        ]) {
            await expect(field).toHaveValue(value);
            await expect(field).toHaveAttribute('aria-invalid', 'true');
            await expect(field).toHaveAccessibleDescription(message);
        }
    },
};

export const Processing: Story = {
    args: { ...detail, processing: true },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.heading)).toBeVisible());

        for (const label of [args.submitLabel, 'キャンセル', '削除']) {
            await expect(button(args.heading, label)).toBeDisabled();
        }

        await userEvent.type(fields(args.heading).name, '{Enter}');
        await expect(args.onSubmit).not.toHaveBeenCalled();

        await userEvent.click(button(args.heading, 'Close'));
        await userEvent.keyboard('{Escape}');
        await userEvent.click(overlay());
        await expect(args.onClose).not.toHaveBeenCalled();
    },
};
