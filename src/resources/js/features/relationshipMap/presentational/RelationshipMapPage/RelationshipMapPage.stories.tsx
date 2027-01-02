import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { RelationshipMapPage } from '.';

const storyPath = '/stories/q7RkZ2mWc9TbX4LpVn8Ys';

const momotaro = { publicId: 'C1mOmOt7JcW9aQx4VoZk0', name: '桃太郎' };
const grandfather = { publicId: 'C2jIiSa7JcW9aQx4VoZk0', name: 'おじいさん' };
const grandmother = { publicId: 'C3bAaSa7JcW9aQx4VoZk0', name: 'おばあさん' };
const dog = { publicId: 'C4dOgPu7JcW9aQx4VoZk0', name: '犬' };
const monkey = { publicId: 'C5mOnKy7JcW9aQx4VoZk0', name: '猿' };
const pheasant = { publicId: 'C6kIjIu7JcW9aQx4VoZk0', name: '雉' };
const ogre = { publicId: 'C7oNiPu7JcW9aQx4VoZk0', name: '鬼' };

const villager = { publicId: 'C8vIlGr7JcW9aQx4VoZk0', name: '村人' };

const birthId = 'L1bIrTh7JcW9aQx4VoZk0';
const departureId = 'L2dEpAr7JcW9aQx4VoZk0';
const dangoId = 'S3dAnGo7JcW9aQx4VoZk0';
const monkeySceneId = 'S5mOnKy7JcW9aQx4VoZk0';

const lines: App.Data.RelationshipMap.RelationshipMapLineData[] = [
    {
        publicId: birthId,
        summary: '誕生',
        presenceChangeCount: 0,
        sequences: [
            {
                publicId: 'Q1pEaCh7JcW9aQx4VoZk0',
                summary: '桃が流れてくる',
                presenceChangeCount: 0,
                scenes: [
                    {
                        publicId: 'S1rIvEr7JcW9aQx4VoZk0',
                        summary: '川で桃を拾う',
                        presenceChangeCount: 1,
                    },
                    {
                        publicId: 'S2bAbYy7JcW9aQx4VoZk0',
                        summary: '桃から赤ん坊が生まれる',
                        presenceChangeCount: 2,
                    },
                ],
            },
            {
                publicId: 'Q2gRoWs7JcW9aQx4VoZk0',
                summary: '桃太郎が育つ',
                presenceChangeCount: 0,
                scenes: [],
            },
        ],
    },
    {
        publicId: departureId,
        summary: '旅立ち',
        presenceChangeCount: 1,
        sequences: [
            {
                publicId: 'Q3dEcId7JcW9aQx4VoZk0',
                summary: '決意する',
                presenceChangeCount: 0,
                scenes: [
                    {
                        publicId: dangoId,
                        summary: 'きびだんごを受け取る',
                        presenceChangeCount: 2,
                    },
                ],
            },
            {
                publicId: 'Q4pArTy7JcW9aQx4VoZk0',
                summary: '仲間が増える',
                presenceChangeCount: 0,
                scenes: [
                    {
                        publicId: 'S4dOgGy7JcW9aQx4VoZk0',
                        summary: '犬と出会う',
                        presenceChangeCount: 1,
                    },
                    {
                        publicId: monkeySceneId,
                        summary: '猿と出会う',
                        presenceChangeCount: 2,
                    },
                    {
                        publicId: 'S6kIjIu7JcW9aQx4VoZk0',
                        summary: '雉と出会う',
                        presenceChangeCount: 1,
                    },
                ],
            },
        ],
    },
    {
        publicId: 'L3bAtTl7JcW9aQx4VoZk0',
        summary: '鬼退治',
        presenceChangeCount: 1,
        sequences: [],
    },
];

const entered = { enteredHere: true };
const stayed = { enteredHere: false };

const meta = {
    title: 'RelationshipMap/RelationshipMapPage',
    component: RelationshipMapPage,
    args: {
        storyTitle: '桃太郎',
        storiesHref: '/stories',
        structureHref: `${storyPath}/structure`,
        createCharacterHref: `${storyPath}/characters/create`,
        navItems: [
            {
                label: '相関図',
                href: `${storyPath}/relationship-map`,
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        positionHref: (position) =>
            `${storyPath}/relationship-map?position=${position}`,
        lines,
        startPresenceChangeCount: 0,
        exitedCharacters: [],
        presenceChanges: [],
        processing: false,
        onEnter: fn(),
        onSelectCharacter: fn(),
        onDeleteChange: fn(),
    },
} satisfies Meta<typeof RelationshipMapPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** シーンを選んでいる。この位置で変わった人物と、変わっていない人物がいる */
export const Scene: Story = {
    args: {
        selected: { position: monkeySceneId, summary: '猿と出会う' },
        presentCharacters: [
            { ...momotaro, ...stayed },
            { ...dog, ...stayed },
            { ...monkey, ...entered },
        ],
        absentCharacters: [grandfather, grandmother, pheasant, ogre],
        presenceChanges: [
            {
                publicId: 'P1mOnKy7JcW9aQx4VoZk0',
                characterName: monkey.name,
                type: 'entrance',
                isEffective: true,
                overriddenBy: null,
            },
            {
                publicId: 'P2oLdMn7JcW9aQx4VoZk0',
                characterName: grandfather.name,
                type: 'exit',
                isEffective: false,
                overriddenBy: null,
            },
        ],
    },
};

/** ラインを選んでいる。ラインに記録した退場が、中のシーンの登場で図に表れない */
export const LineOverriddenInside: Story = {
    args: {
        selected: { position: departureId, summary: '旅立ち' },
        presentCharacters: [
            { ...momotaro, ...stayed },
            { ...dog, ...entered },
            { ...monkey, ...entered },
            { ...pheasant, ...entered },
        ],
        absentCharacters: [grandfather, grandmother, ogre],
        exitedCharacters: [grandfather, grandmother],
        presenceChanges: [
            {
                publicId: 'P3dOgEx7JcW9aQx4VoZk0',
                characterName: dog.name,
                type: 'exit',
                isEffective: false,
                overriddenBy: {
                    position: 'S4dOgGy7JcW9aQx4VoZk0',
                    summary: '犬と出会う',
                },
            },
        ],
    },
};

/** ラインに記録した登場が、中のシーンの退場で図に表れない */
export const EntranceOverriddenInside: Story = {
    args: {
        selected: { position: departureId, summary: '旅立ち' },
        presentCharacters: [
            { ...momotaro, ...stayed },
            { ...dog, ...entered },
            { ...monkey, ...entered },
            { ...pheasant, ...entered },
        ],
        absentCharacters: [grandfather, grandmother, villager, ogre],
        presenceChanges: [
            {
                publicId: 'P4jIiEn7JcW9aQx4VoZk0',
                characterName: villager.name,
                type: 'entrance',
                isEffective: true,
                overriddenBy: {
                    position: dangoId,
                    summary: 'きびだんごを受け取る',
                },
            },
        ],
    },
};

/** 構成があるときに、物語の始まりを選んでいる */
export const Start: Story = {
    args: {
        startPresenceChangeCount: 1,
        selected: { position: 'start', summary: null },
        presentCharacters: [{ ...grandfather, ...entered }],
        absentCharacters: [momotaro, grandmother, dog, monkey, pheasant, ogre],
        presenceChanges: [
            {
                publicId: 'P5sTaRt7JcW9aQx4VoZk0',
                characterName: grandfather.name,
                type: 'entrance',
                isEffective: true,
                overriddenBy: null,
            },
        ],
    },
};

/** その時点で誰も登場していない */
export const NobodyPresent: Story = {
    args: {
        selected: { position: birthId, summary: '誕生' },
        presentCharacters: [],
        absentCharacters: [momotaro, grandfather],
    },
};

/** 全員が登場していて、登場させる人物が残っていない */
export const EveryonePresent: Story = {
    args: {
        selected: { position: birthId, summary: '誕生' },
        presentCharacters: [
            { ...momotaro, ...entered },
            { ...grandfather, ...stayed },
        ],
        absentCharacters: [],
    },
};

/** 構成がまだない */
export const WithoutStructure: Story = {
    args: {
        lines: [],
        startPresenceChangeCount: 2,
        selected: { position: 'start', summary: null },
        presentCharacters: [
            { ...momotaro, ...entered },
            { ...dog, ...entered },
        ],
        absentCharacters: [monkey],
        presenceChanges: [momotaro, dog].map(({ name }, i) => ({
            publicId: `P6sTaRt7JcW9aQx4VoZk${i}`,
            characterName: name,
            type: 'entrance' as const,
            isEffective: true,
            overriddenBy: null,
        })),
    },
};

/** 登場人物がまだ 1 人もいない */
export const WithoutCharacters: Story = {
    args: {
        lines: [],
        selected: { position: 'start', summary: null },
        presentCharacters: [],
        absentCharacters: [],
    },
};

export const ManyAndLong: Story = {
    args: {
        storyTitle: 'あ'.repeat(100),
        lines: Array.from({ length: 4 }, (_, i) => ({
            publicId: `L8vMd3XqTf6RzN1sLb5Y${i}`,
            summary:
                i === 0
                    ? 'とても長い概要のライン'.repeat(23)
                    : `ライン ${i + 1}`,
            presenceChangeCount: i,
            sequences: Array.from({ length: 3 }, (_, j) => ({
                publicId: `Q8vMd3XqTf6RzN1sLb5${i}${j}`,
                summary: `シークエンス ${i + 1}-${j + 1}`,
                presenceChangeCount: 0,
                scenes: Array.from({ length: 4 }, (_, k) => ({
                    publicId: `S8vMd3XqTf6RzN1sLb${i}${j}${k}`,
                    summary: `シーン ${i + 1}-${j + 1}-${k + 1}`,
                    presenceChangeCount: k,
                })),
            })),
        })),
        selected: {
            position: 'L8vMd3XqTf6RzN1sLb5Y0',
            summary: 'とても長い概要のライン'.repeat(23),
        },
        presentCharacters: Array.from({ length: 24 }, (_, i) => ({
            publicId: `C8vMd3XqTf6RzN1sLb5${String(i).padStart(2, '0')}`,
            name: i === 1 ? 'a'.repeat(255) : `村人 ${i + 1}`,
            enteredHere: i % 5 === 0,
        })),
        absentCharacters: [ogre],
        presenceChanges: [
            {
                publicId: 'P7lOnGg7JcW9aQx4VoZk0',
                characterName: 'a'.repeat(255),
                type: 'entrance',
                isEffective: true,
                overriddenBy: null,
            },
        ],
    },
};

/** 記録を消している間 */
export const Processing: Story = {
    args: { ...Scene.args, processing: true },
};
