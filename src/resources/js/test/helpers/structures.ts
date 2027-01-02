type StructureShowProps = App.Data.Structure.StructureShowPageData;

export const meetingScene = {
    publicId: 'S4BzYh9LoKs2FpN7dTq6M',
    summary: '灯台守と出会う',
    detail: null,
};

export const arrivalScene = {
    publicId: 'S5nRt1CyEi8DmU6jGf3Lp',
    summary: '最終列車を降りる',
    detail: '駅にはミオのほかに誰もいない。\n\n遠くに消えた灯台が見える。',
};

export const entranceSequence = {
    publicId: 'Q2HgPu7JcW9aQx4VoZk0B',
    summary: '街の入口',
    detail: '街に入るまで。\n二日間の出来事。',
    scenes: [arrivalScene, meetingScene],
};

export const searchSequence = {
    publicId: 'Q7JcW9aQx4VoZk0Be2HgP',
    summary: '破られた頁を探す',
    detail: null,
    scenes: [],
};

/** 3 段すべてがあるライン */
export const arrivalLine = {
    publicId: 'L8vMd3XqTf6RzN1sLb5Yw',
    summary: '灯台の街に着く',
    detail: '星が降らなくなった街に、\n灯守の見習いとしてミオがやって来る。',
    sequences: [entranceSequence],
};

/** シークエンスだけのライン */
export const mysteryLine = {
    publicId: 'L3XqTf6RzN1sLb5YwK8vM',
    summary: '星が消えた理由を追う',
    detail: null,
    sequences: [searchSequence],
};

/** 中が空のライン */
export const lightLine = {
    publicId: 'L6RzN1sLb5YwK8vMd3XqT',
    summary: '灯台に火がともる',
    detail: null,
    sequences: [],
};

export function makeStructureShowProps(
    lines: StructureShowProps['lines'] = [arrivalLine, mysteryLine, lightLine],
): StructureShowProps {
    return {
        story: { publicId: 'q7RkZ2mWc9TbX4LpVn8Ys', title: '星降る街の記録' },
        lines,
    };
}

export function makeEmptyStructureShowProps(): StructureShowProps {
    return makeStructureShowProps([]);
}
