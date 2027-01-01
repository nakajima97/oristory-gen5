type TermIndexProps = App.Data.Term.TermIndexPageData;

export const lampkeeper = {
    publicId: 'K8vMd3XqTf6RzN1sLb5Yw',
    name: '灯守',
    reading: 'ひもり',
    description: '街の灯りを見回る人々の組織。\n\n北の塔に暮らしている。',
};

export const northTower = {
    publicId: 'e2HgPu7JcW9aQx4VoZk0B',
    name: '北の塔',
    reading: null,
    description: null,
};

export function makeTermIndexProps(
    terms: TermIndexProps['terms'] = [lampkeeper, northTower],
): TermIndexProps {
    return {
        story: { publicId: 'q7RkZ2mWc9TbX4LpVn8Ys', title: '星降る街の記録' },
        terms,
    };
}

export function makeEmptyTermIndexProps(): TermIndexProps {
    return makeTermIndexProps([]);
}
