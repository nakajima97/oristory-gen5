import { router } from '@inertiajs/react';
import { act } from '@testing-library/react';
import { vi } from 'vite-plus/test';

type Visit = { url: string; method: string };

type SentVisit = Visit & { data: unknown };

type VisitCallbacks = {
    onBefore?: (visit: unknown) => unknown;
    onStart?: (visit: unknown) => unknown;
    onSuccess?: (page: unknown) => unknown;
    onError?: (errors: Record<string, string>) => unknown;
    onFinish?: (visit: unknown) => unknown;
};

function toVisit(href: unknown, options: unknown): Visit {
    const optionMethod =
        typeof options === 'object' && options !== null && 'method' in options
            ? String(options.method)
            : undefined;

    if (typeof href === 'object' && href !== null && 'url' in href) {
        const pairMethod = 'method' in href ? String(href.method) : undefined;

        return {
            url: new URL(String(href.url), window.location.origin).pathname,
            method: (optionMethod ?? pairMethod ?? 'get').toLowerCase(),
        };
    }

    return {
        url: new URL(String(href), window.location.origin).pathname,
        method: (optionMethod ?? 'get').toLowerCase(),
    };
}

function toData(options: unknown): unknown {
    if (typeof options !== 'object' || options === null) {
        return {};
    }

    const data = 'data' in options ? options.data : {};

    return data instanceof FormData ? Object.fromEntries(data) : data;
}

/**
 * router.post や useForm・Form の送信は、どれも router.visit を通る。
 * visit を差し替えて通信を止め、送られた URL とメソッドを記録する。
 */
export function spyRouterVisits(): () => Visit[] {
    const spy = vi.spyOn(router, 'visit').mockImplementation(() => {});

    return () =>
        spy.mock.calls.map(([href, options]) => toVisit(href, options));
}

export type ControlledVisits = {
    sent: () => SentVisit[];
    succeed: () => Promise<void>;
    fail: (errors: Record<string, string>) => Promise<void>;
};

/**
 * router.visit を差し替え、送られた URL・メソッド・データを記録する。
 * 送られた visit は応答を返さないまま「送信中」に留まり、
 * succeed / fail を呼ぶと、最後に送られた visit にサーバーの応答を返す。
 * コールバックは Inertia の順（onBefore → onStart → onSuccess か onError → onFinish）で呼ぶ。
 */
export function controlRouterVisits(): ControlledVisits {
    const sent: SentVisit[] = [];
    const pending: VisitCallbacks[] = [];

    vi.spyOn(router, 'visit').mockImplementation((href, options = {}) => {
        const callbacks = options as VisitCallbacks;
        const visit = { ...toVisit(href, options), data: toData(options) };

        if (callbacks.onBefore?.(visit) === false) {
            return;
        }

        sent.push(visit);
        pending.push(callbacks);
        callbacks.onStart?.(visit);
    });

    const respond = async (
        handle: (callbacks: VisitCallbacks) => unknown,
    ): Promise<void> => {
        const callbacks = pending.pop();

        if (!callbacks) {
            throw new Error('応答を返す visit がない');
        }

        await act(async () => {
            await handle(callbacks);
            await callbacks.onFinish?.({});
        });
    };

    return {
        sent: () => [...sent],
        succeed: () =>
            respond((callbacks) =>
                callbacks.onSuccess?.({
                    component: 'Story/Index',
                    url: '/stories',
                    props: { errors: {} },
                }),
            ),
        fail: (errors) => respond((callbacks) => callbacks.onError?.(errors)),
    };
}
