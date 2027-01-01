import { expect, test } from 'vite-plus/test';
import { splitSource } from '@/features/reference/utils/split-source';

test('未記入なら空の配列になる', () => {
    expect(splitSource(null)).toEqual([]);
});

test('URL とそれ以外に分け、改行も含めて元の文字を残す', () => {
    expect(
        splitSource('港町書房\nhttps://example.com/a（2026年閲覧）'),
    ).toEqual([
        { text: '港町書房\n', href: null },
        { text: 'https://example.com/a', href: 'https://example.com/a' },
        { text: '（2026年閲覧）', href: null },
    ]);
});

test.each([
    { source: '(https://example.com/a).', url: 'https://example.com/a' },
    {
        source: '(https://example.com/Star_(poem))',
        url: 'https://example.com/Star_(poem)',
    },
    { source: 'https://example.com/a)(b)', url: 'https://example.com/a)(b)' },
    { source: 'https://example.com/a.,)', url: 'https://example.com/a' },
])('$source の URL は $url', ({ source, url }) => {
    const parts = splitSource(source);

    expect(parts.filter((part) => part.href !== null)).toEqual([
        { text: url, href: url },
    ]);
    expect(parts.map((part) => part.text).join('')).toBe(source);
});

test.each(['https://', 'https://.', 'http://)'])(
    '%s はリンクにしない',
    (source) => {
        expect(splitSource(source)).toEqual([{ text: source, href: null }]);
    },
);
