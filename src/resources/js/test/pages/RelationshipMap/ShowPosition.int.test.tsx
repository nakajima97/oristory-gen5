import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vite-plus/test';
import RelationshipMapShow from '@/pages/RelationshipMap/Show';
import { openInertiaPage } from '@/test/helpers/inertia-app';
import {
    companionsSequence,
    departureLine,
    dogEntrance,
    makeRelationshipMapShowProps,
    meetDogScene,
} from '@/test/helpers/relationship-maps';

afterEach(() => {
    vi.restoreAllMocks();
});

const mapPath = '/stories/q7RkZ2mWc9TbX4LpVn8Ys/relationship-map';

function serverPage(
    url: string,
    selected: { position: string; summary: string | null },
    presenceChanges: App.Data.RelationshipMap.PresenceChangeData[] = [],
) {
    return {
        component: 'RelationshipMap/Show',
        url,
        props: {
            ...makeRelationshipMapShowProps({ selected, presenceChanges }),
        },
    };
}

const positions = [
    {
        label: '物語の始まり',
        selected: { position: 'start', summary: null },
        heading: '物語の始まり',
    },
    ...[departureLine, companionsSequence, meetDogScene].map(
        ({ publicId, summary }) => ({
            label: summary,
            selected: { position: publicId, summary },
            heading: `「${summary}」の終わりの時点`,
        }),
    ),
];

const battleHeading = '「鬼退治」の終わりの時点';

/** position を付けない URL で開く。選ばれているのは、リンクを押して移る先のどれとも違う「鬼退治」 */
function openMap() {
    return openInertiaPage(
        serverPage(
            mapPath,
            { position: 'L6RzN1sLb5YwK8vMd3XqT', summary: '鬼退治' },
            [
                {
                    ...dogEntrance,
                    overriddenBy: {
                        position: meetDogScene.publicId,
                        summary: meetDogScene.summary,
                    },
                },
            ],
        ),
        RelationshipMapShow,
        positions.map(({ selected }) =>
            serverPage(`${mapPath}?position=${selected.position}`, selected),
        ),
    );
}

function band() {
    return screen.getByRole('navigation', { name: '構成の位置' });
}

function bandLink(label: string) {
    const link = [...band().querySelectorAll('a')].find(
        (element) => element.textContent?.replace(/変化\d+件$/, '') === label,
    );

    if (!link) {
        throw new Error(`帯に位置が無い: ${label}`);
    }

    return link;
}

async function expectPosition(heading: string, url: string) {
    expect(
        await screen.findByRole('heading', { name: heading }),
    ).toBeInTheDocument();
    await waitFor(() =>
        expect(window.location.pathname + window.location.search).toBe(url),
    );
}

test.each(positions)(
    '帯の「$label」を選ぶと URL が変わり、帯とページのスクロールは動かず、ブラウザの「戻る」で前の位置に戻る',
    async ({ label, selected, heading }) => {
        const user = userEvent.setup();
        await openMap();
        await expectPosition(battleHeading, mapPath);
        const bandBefore = band();
        bandBefore.scrollLeft = 120;
        const scrollTo = vi.spyOn(window, 'scrollTo');

        await user.click(bandLink(label));

        await expectPosition(
            heading,
            `${mapPath}?position=${selected.position}`,
        );
        expect(band()).toBe(bandBefore);
        expect(band().scrollLeft).toBe(120);
        expect(scrollTo).not.toHaveBeenCalled();

        act(() => window.history.back());

        await expectPosition(battleHeading, mapPath);
    },
);

test('記録の説明にある中の単位を選んでも、その位置に移り、帯とページのスクロールは動かない', async () => {
    const user = userEvent.setup();
    await openMap();
    const bandBefore = band();
    bandBefore.scrollLeft = 120;
    const scrollTo = vi.spyOn(window, 'scrollTo');
    const link = screen
        .getAllByRole('link', { name: meetDogScene.summary })
        .find((element) => !bandBefore.contains(element));

    if (!link) {
        throw new Error('記録の説明に、中の単位へのリンクが無い');
    }

    await user.click(link);

    await expectPosition(
        `「${meetDogScene.summary}」の終わりの時点`,
        `${mapPath}?position=${meetDogScene.publicId}`,
    );
    expect(band()).toBe(bandBefore);
    expect(band().scrollLeft).toBe(120);
    expect(scrollTo).not.toHaveBeenCalled();
});
