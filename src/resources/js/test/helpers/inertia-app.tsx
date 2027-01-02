import { App, http, type ResolvedComponent, router } from '@inertiajs/react';
import { act, render, screen, waitFor } from '@testing-library/react';
import { StrictMode } from 'react';
import { expect } from 'vite-plus/test';

type ServerPage = {
    component: string;
    url: string;
    props: Record<string, unknown>;
};

type SentRequest = { url: string; method: string; data: unknown };

type HttpClient = Extract<
    Parameters<typeof http.setClient>[0],
    { request: unknown }
>;
type HttpResponse = Awaited<ReturnType<HttpClient['request']>>;

const otherPageName = 'Test/Other';
const previousUrl = '/previous';

// jsdom に無く、router がページを切り替えるたびに呼ぶ
window.scrollTo = () => {};

function OtherPage({ url }: { url: string }) {
    return <p>{`開いたページ: ${url}`}</p>;
}

function otherPage(url: string): ServerPage {
    return { component: otherPageName, url, props: { url } };
}

// router はテストファイルの中で 1 度しか初期化されず、最初に渡した resolveComponent を使い続ける。
// テストごとに開くページを変えられるように、参照先をここに置く
const components = new Map<string, ResolvedComponent>([
    [otherPageName, OtherPage],
]);

function resolveComponent(name: string): ResolvedComponent {
    const component = components.get(name);

    if (!component) {
        throw new Error(`テストに用意していないページ: ${name}`);
    }

    return component;
}

function toPage({ component, url, props }: ServerPage) {
    return {
        component,
        url,
        props: { errors: {}, ...props },
        version: null,
        flash: {},
        rescuedProps: [],
        rememberedState: {},
    };
}

function toResponse(page: ServerPage): HttpResponse {
    return {
        status: 200,
        headers: { 'x-inertia': 'true' },
        data: JSON.stringify(toPage(page)),
    };
}

export async function expectOtherPage(url: string): Promise<void> {
    expect(await screen.findByText(`開いたページ: ${url}`)).toBeInTheDocument();
    expect(window.location.pathname).toBe(url);
}

/** 起きないはずの移動やダイアログが、遅れて起きることもないのを確かめるために待つ */
export async function settle(): Promise<void> {
    await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
    });
}

export type InertiaAppPage = {
    /** ページを開いた後に送られたリクエスト */
    requests: () => SentRequest[];
    /** 送信（GET 以外）は、これを呼ぶまで「送信中」に留まる。リダイレクトをたどった先のページを渡す */
    respond: (
        page: Omit<ServerPage, 'component'> & { component?: string },
    ) => Promise<void>;
};

/**
 * 本物の Inertia の router と App でページを開き、通信だけを差し替える。
 * 履歴には 1 つ前のページ（/previous）があり、ブラウザの「戻る」で戻れる。
 * GET の移動先は、linkedPages にクエリまで一致する URL があればそのページ、なければ URL だけを表示する仮のページになる。
 * linkedPages は、どれも最初に開くページと同じコンポーネントで描画する。
 */
export async function openInertiaPage(
    page: ServerPage,
    component: ResolvedComponent,
    linkedPages: ServerPage[] = [],
): Promise<InertiaAppPage> {
    const sent: SentRequest[] = [];
    const pending: ((response: HttpResponse) => void)[] = [];

    // 履歴はテストをまたいで残る。前のテストが始めた履歴の移動が、このテストの途中で起きないようにする
    await settle();

    components.set(page.component, component);
    http.setClient({
        request: ({ url, method, data }) => {
            const { pathname: path, search } = new URL(
                url,
                window.location.origin,
            );
            const linkedPage = linkedPages.find(
                (linked) => linked.url === path + search,
            );

            sent.push({ url: path, method: method.toLowerCase(), data });

            if (method.toLowerCase() !== 'get') {
                return new Promise((resolve) => pending.push(resolve));
            }

            return Promise.resolve(
                toResponse(
                    linkedPage ?? (path === page.url ? page : otherPage(path)),
                ),
            );
        },
    });

    render(
        <StrictMode>
            <App
                initialPage={toPage(otherPage(previousUrl))}
                initialComponent={OtherPage}
                resolveComponent={resolveComponent}
            />
        </StrictMode>,
    );

    for (const url of [previousUrl, page.url]) {
        await act(async () => {
            await new Promise<void>((resolve) => {
                router.visit(url, { onFinish: () => resolve() });
            });
        });
        await waitFor(() => expect(window.location.pathname).toBe(url));
    }

    sent.length = 0;

    return {
        requests: () => [...sent],
        respond: async (response) => {
            const resolve = pending.shift();

            if (!resolve) {
                throw new Error('応答を返すリクエストがない');
            }

            await act(async () => {
                resolve(toResponse({ component: otherPageName, ...response }));
                await new Promise((done) => setTimeout(done, 0));
            });
        },
    };
}
