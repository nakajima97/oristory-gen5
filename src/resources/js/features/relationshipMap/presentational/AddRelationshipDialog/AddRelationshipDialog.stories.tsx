import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { AddRelationshipDialog } from '.';

const momotaro = { publicId: 'C1mOmOt7JcW9aQx4VoZk0', name: '桃太郎' };
const dog = { publicId: 'C4dOgPu7JcW9aQx4VoZk0', name: '犬' };
const monkey = { publicId: 'C5mOnKy7JcW9aQx4VoZk0', name: '猿' };

const meta = {
    title: 'RelationshipMap/AddRelationshipDialog',
    component: AddRelationshipDialog,
    args: {
        open: true,
        positionLabel: '猿と出会う',
        characters: [momotaro, dog, monkey],
        source: '',
        onSourceChange: fn(),
        target: '',
        onTargetChange: fn(),
        label: '',
        onLabelChange: fn(),
        currentLabel: null,
        errors: {},
        processing: false,
        onSubmit: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof AddRelationshipDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Filled: Story = {
    args: { source: dog.publicId, target: monkey.publicId, label: '反発' },
};

/** 選んだ向きに、すでに関係がある */
export const AlreadyRelated: Story = {
    args: {
        source: dog.publicId,
        target: momotaro.publicId,
        label: '信頼',
        currentLabel: '忠誠',
    },
};

export const WithErrors: Story = {
    args: {
        errors: {
            source: '誰からの関係かを選んでください',
            target: '誰への関係かを選んでください',
            label: '関係を入力してください',
        },
    },
};

export const LongText: Story = {
    args: {
        positionLabel: 'とても長い概要のライン'.repeat(23),
        characters: [{ ...momotaro, name: 'a'.repeat(255) }, dog],
        source: momotaro.publicId,
        target: dog.publicId,
        label: 'あ'.repeat(255),
        currentLabel: 'い'.repeat(255),
    },
};

export const Processing: Story = {
    args: { ...Filled.args, processing: true },
};
