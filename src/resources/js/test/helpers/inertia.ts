import { router } from '@inertiajs/react';
import { vi } from 'vite-plus/test';

type Visit = { url: string; method: string };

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

/**
 * router.post や useForm・Form の送信は、どれも router.visit を通る。
 * visit を差し替えて通信を止め、送られた URL とメソッドを記録する。
 */
export function spyRouterVisits(): () => Visit[] {
    const spy = vi.spyOn(router, 'visit').mockImplementation(() => {});

    return () =>
        spy.mock.calls.map(([href, options]) => toVisit(href, options));
}
