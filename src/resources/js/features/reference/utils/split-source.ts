import type { SourcePart } from '@/features/reference/presentational/ReferenceListPage';

function endsWithUnpairedParen(url: string): boolean {
    if (!url.endsWith(')')) {
        return false;
    }

    let depth = 0;

    for (let i = url.length - 1; i >= 0; i--) {
        if (url[i] === ')') {
            depth++;
        } else if (url[i] === '(') {
            depth--;
        }

        if (depth === 0) {
            return false;
        }
    }

    return true;
}

function trimUrlEnd(url: string): string {
    let trimmed = url;

    while (/[.,]$/.test(trimmed) || endsWithUnpairedParen(trimmed)) {
        trimmed = trimmed.slice(0, -1);
    }

    return trimmed;
}

export function splitSource(source: string | null): SourcePart[] {
    if (source === null) {
        return [];
    }

    const parts: SourcePart[] = [];
    let end = 0;

    // [!-~] は、空白を除く半角の英数字と記号
    for (const match of source.matchAll(/https?:\/\/[!-~]+/g)) {
        const url = trimUrlEnd(match[0]);

        if (/^https?:\/\/$/.test(url)) {
            continue;
        }

        if (match.index > end) {
            parts.push({ text: source.slice(end, match.index), href: null });
        }

        parts.push({ text: url, href: url });
        end = match.index + url.length;
    }

    if (end < source.length) {
        parts.push({ text: source.slice(end), href: null });
    }

    return parts;
}
