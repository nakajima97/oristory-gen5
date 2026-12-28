type MotifIndexProps = App.Data.Motif.MotifIndexPageData;

export const stardust = {
    publicId: 'K8vMd3XqTf6RzN1sLb5Yw',
    name: '星屑',
    description: '町へ散った、光る欠片。\n\n失われたものの名残。',
};

export const light = {
    publicId: 'e2HgPu7JcW9aQx4VoZk0B',
    name: '消えかけの灯り',
    description: null,
};

export function makeMotifIndexProps(
    motifs: MotifIndexProps['motifs'] = [stardust, light],
): MotifIndexProps {
    return {
        story: { publicId: 'q7RkZ2mWc9TbX4LpVn8Ys', title: '星降る街の記録' },
        motifs,
    };
}

export function makeEmptyMotifIndexProps(): MotifIndexProps {
    return makeMotifIndexProps([]);
}
