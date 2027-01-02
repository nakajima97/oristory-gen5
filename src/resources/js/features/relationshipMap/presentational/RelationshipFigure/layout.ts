type Point = { x: number; y: number };
type Box = Point & { width: number; height: number };

type Edge = { source: number; target: number; label: string };

export const nodeSize = { width: 128, height: 56 };

const paddingX = 24;
const paddingY = 52;
const labelMaxWidth = 112;
/** 線のふくらみ。ほかの人物の上を通らない最初のものを使う */
const bows = [100, 60, 30];
/** 線の見えている部分のどこにラベルを置くか。ほかと重ならない最初の場所に置く */
const labelPlaces = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74];

function centers(count: number): { points: Point[]; radius: Point } {
    const half = Math.sin(Math.PI / Math.max(count, 2));
    const radius = {
        x: count <= 1 ? 0 : Math.max(260, 80 / half),
        y: count <= 2 ? 0 : Math.max(160, 90 / half),
    };
    // 2 人なら左右に、3 人からは真上から時計回りに並べる
    const startAngle = count <= 2 ? Math.PI : -Math.PI / 2;

    return {
        radius,
        points: Array.from({ length: count }, (_, i) => {
            const angle = startAngle + (2 * Math.PI * i) / count;

            return {
                x: radius.x * Math.cos(angle),
                y: radius.y * Math.sin(angle),
            };
        }),
    };
}

function isInside(point: Point, center: Point, margin: number) {
    return (
        Math.abs(point.x - center.x) < nodeSize.width / 2 + margin &&
        Math.abs(point.y - center.y) < nodeSize.height / 2 + margin
    );
}

function overlap(a: Box, b: Box) {
    const width =
        Math.min(a.x + a.width / 2, b.x + b.width / 2) -
        Math.max(a.x - a.width / 2, b.x - b.width / 2);
    const height =
        Math.min(a.y + a.height / 2, b.y + b.height / 2) -
        Math.max(a.y - a.height / 2, b.y - b.height / 2);

    return Math.max(width, 0) * Math.max(height, 0);
}

function labelSize(label: string) {
    const textWidth = Array.from(label).reduce(
        (sum, character) => sum + (character.charCodeAt(0) < 256 ? 7 : 12),
        0,
    );

    return {
        width: Math.min(textWidth + 20, labelMaxWidth),
        height: textWidth + 20 > labelMaxWidth ? 44 : 28,
    };
}

function curve(a: Point, b: Point, bow: number) {
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    const c = {
        x: (a.x + b.x) / 2 - ((b.y - a.y) / length) * bow,
        y: (a.y + b.y) / 2 + ((b.x - a.x) / length) * bow,
    };
    /** s と t が同じなら線の上の点、違えば s から t までを切り出した線の制御点 */
    const blossom = (s: number, t: number): Point => {
        const weights = [(1 - s) * (1 - t), s * (1 - t) + t * (1 - s), s * t];

        return {
            x: weights[0] * a.x + weights[1] * c.x + weights[2] * b.x,
            y: weights[0] * a.y + weights[1] * c.y + weights[2] * b.y,
        };
    };
    const steps = Array.from({ length: 101 }, (_, i) => i / 100);
    const start = steps.findLast((t) => isInside(blossom(t, t), a, 2)) ?? 0;
    const end = steps.find((t) => isInside(blossom(t, t), b, 4)) ?? 1;

    return {
        /** 見えている部分の始点を 0、終点を 1 とする */
        at: (ratio: number) => {
            const t = start + (end - start) * ratio;

            return blossom(t, t);
        },
        from: blossom(start, start),
        control: blossom(start, end),
        to: blossom(end, end),
    };
}

function avoidingCurve(nodes: Point[], source: number, target: number) {
    const others = nodes.filter((_, i) => i !== source && i !== target);
    const curves = bows.map((bow) => curve(nodes[source], nodes[target], bow));
    const ratios = Array.from({ length: 51 }, (_, i) => i / 50);

    return (
        curves.find(({ at }) =>
            ratios.every((ratio) =>
                others.every((other) => !isInside(at(ratio), other, 4)),
            ),
        ) ?? curves[curves.length - 1]
    );
}

function arrowHead(control: Point, to: Point) {
    const angle = Math.atan2(to.y - control.y, to.x - control.x);
    const corner = (turn: number) =>
        `${to.x - 10 * Math.cos(angle + turn)} ${to.y - 10 * Math.sin(angle + turn)}`;

    return `M${to.x} ${to.y}L${corner(0.45)}L${corner(-0.45)}Z`;
}

/** 人物を円の形に並べ、関係の線とラベルの場所を決める */
export function layOut(count: number, edges: Edge[]) {
    const { points, radius } = centers(count);
    const width = 2 * radius.x + nodeSize.width + 2 * paddingX;
    const height = 2 * radius.y + nodeSize.height + 2 * paddingY;
    const nodes = points.map(({ x, y }) => ({
        x: x + width / 2,
        y: y + height / 2,
    }));
    const lines = edges.map(({ source, target }) =>
        avoidingCurve(nodes, source, target),
    );
    const occupied: Box[] = [
        ...nodes.map(({ x, y }) => ({
            x,
            // 「登場」の印が上にはみ出す分を含める
            y: y - 5,
            width: nodeSize.width,
            height: nodeSize.height + 10,
        })),
        // 矢じり
        ...lines.map(({ to }) => ({ ...to, width: 24, height: 24 })),
    ];

    return {
        width,
        height,
        nodes,
        edges: edges.map(({ label }, i) => {
            const line = lines[i];
            const size = labelSize(label);
            const places = labelPlaces.map((ratio) => {
                const box = { ...line.at(ratio), ...size };

                return {
                    box,
                    overlapped: occupied.reduce(
                        (sum, other) => sum + overlap(box, other),
                        0,
                    ),
                };
            });
            const { box } = places.reduce((best, place) =>
                place.overlapped < best.overlapped ? place : best,
            );
            occupied.push(box);

            return {
                label: { x: box.x, y: box.y },
                line: `M${line.from.x} ${line.from.y}Q${line.control.x} ${line.control.y} ${line.to.x} ${line.to.y}`,
                head: arrowHead(line.control, line.to),
            };
        }),
    };
}
