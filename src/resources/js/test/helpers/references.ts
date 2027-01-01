type ReferenceIndexProps = App.Data.Reference.ReferenceIndexPageData;

export const lighthouseRecord = {
    publicId: 'K8vMd3XqTf6RzN1sLb5Yw',
    title: '灯台守の記録',
    author: '海野 灯、北川 守',
    source: '港町書房、2019年、p.42-58\nhttps://example.com/books/lighthouse',
    memo: '灯台守の一日の流れが詳しい。\n\n「灯守」の見回りの描写に使う。',
};

export const towerPhotos = {
    publicId: 'e2HgPu7JcW9aQx4VoZk0B',
    title: '古い塔の写真集',
    author: null,
    source: null,
    memo: null,
};

export function makeReferenceIndexProps(
    references: ReferenceIndexProps['references'] = [
        lighthouseRecord,
        towerPhotos,
    ],
): ReferenceIndexProps {
    return {
        story: { publicId: 'q7RkZ2mWc9TbX4LpVn8Ys', title: '星降る街の記録' },
        references,
    };
}

export function makeEmptyReferenceIndexProps(): ReferenceIndexProps {
    return makeReferenceIndexProps([]);
}
