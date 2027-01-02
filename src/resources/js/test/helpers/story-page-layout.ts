import { expect, userEvent, within } from 'storybook/test';

/** 文章や入力欄を置く範囲の幅の上限（px） */
export const readableWidth = 768;
const scrollbarWidth = 15;

function isDesktop() {
    return window.matchMedia('(min-width: 768px)').matches;
}

function storyNav(canvasElement: HTMLElement) {
    return within(canvasElement).getByRole('navigation', {
        name: '作品内ナビ',
    });
}

function navPosition(canvasElement: HTMLElement) {
    const canvas = canvasElement.getBoundingClientRect();
    const nav = storyNav(canvasElement).getBoundingClientRect();

    return {
        left: Math.round(nav.left - canvas.left),
        top: Math.round(nav.top - canvas.top),
    };
}

/**
 * 作品内ナビが、どのページでも同じ決まった位置にある。
 * ヘッドレスのブラウザは縦スクロールバーが幅を取らないので、その分だけ画面を狭めた状態でも確かめる。
 */
export async function expectStoryNavPosition(canvasElement: HTMLElement) {
    const expected = isDesktop()
        ? { left: 40, top: 84 }
        : { left: 24, top: 68 };

    await expect(navPosition(canvasElement)).toEqual(expected);

    const { paddingRight } = canvasElement.style;
    canvasElement.style.paddingRight = `${scrollbarWidth}px`;

    try {
        await expect(navPosition(canvasElement)).toEqual(expected);
    } finally {
        canvasElement.style.paddingRight = paddingRight;
    }
}

/**
 * Tab キーで、戻るリンク、作品内ナビ、ページの中身の順に移る。
 * ほかの操作でフォーカスが動く前に呼ぶ。ページの中身で最初にフォーカスが当たった要素を返す。
 */
export async function expectStoryPageTabOrder(
    canvasElement: HTMLElement,
    backLinkLabel: string,
) {
    const canvas = within(canvasElement);

    await userEvent.tab();
    await expect(
        canvas.getByRole('link', { name: backLinkLabel }),
    ).toHaveFocus();

    for (const link of within(storyNav(canvasElement)).getAllByRole('link')) {
        await userEvent.tab();
        await expect(link).toHaveFocus();
    }

    await userEvent.tab();
    const first = document.activeElement;

    await expect(canvas.getByRole('main')).toContainElement(
        first as HTMLElement | null,
    );

    if (first instanceof HTMLElement) {
        first.blur();
    }

    return first;
}

/** 1 行が長くなりすぎない幅に収まっている */
export async function expectReadableWidth(element: HTMLElement) {
    await expect(element.getBoundingClientRect().width).toBeLessThanOrEqual(
        readableWidth,
    );
}

/** 作品内ナビの右から、画面の右端の余白までの幅いっぱいに広がっている */
export async function expectFullWidth(
    canvasElement: HTMLElement,
    element: HTMLElement,
) {
    const canvas = canvasElement.getBoundingClientRect();
    const nav = storyNav(canvasElement).getBoundingClientRect();
    const { left, right, width } = element.getBoundingClientRect();

    await expect(width).toBeGreaterThan(readableWidth);
    await expect(Math.round(left - nav.right)).toBe(40);
    await expect(Math.round(canvas.right - right)).toBe(40);
}

export async function expectNoPageOverflow(canvasElement: HTMLElement) {
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
        canvasElement.clientWidth,
    );
}
