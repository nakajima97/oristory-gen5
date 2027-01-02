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

/** シークエンスが複数あり、シーンが 2 つのシークエンスに分かれたライン */
export const branchedLine = {
    publicId: 'L4kPw7ZrEh9CuJm2XgVn5',
    summary: '灯台の秘密を知る',
    detail: null,
    sequences: [
        {
            publicId: 'Q5tYm8BvSd3WqLz6HfRc1',
            summary: '地下の書庫',
            detail: null,
            scenes: [
                {
                    publicId: 'S7gNx2KjPa9VeUb4MwTd6',
                    summary: '鍵のかかった扉',
                    detail: null,
                },
                {
                    publicId: 'S8hQy3LkRb1WfVc5NxUe7',
                    summary: '古い灯台日誌',
                    detail: null,
                },
            ],
        },
        {
            publicId: 'Q6uZn9CwTe4XrMa7JgSd2',
            summary: '島への船旅',
            detail: null,
            scenes: [],
        },
        {
            publicId: 'Q8vAp1DxUf5YsNb9KhTe3',
            summary: '先代の灯守',
            detail: null,
            scenes: [
                {
                    publicId: 'S9jRz4MmSc2XgWd6PyVf8',
                    summary: '先代との再会',
                    detail: null,
                },
            ],
        },
    ],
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
