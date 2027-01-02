type Line = App.Data.Structure.LineData;
type Sequence = App.Data.Structure.SequenceData;
type Scene = App.Data.Structure.SceneData;

export function findLine(lines: Line[], publicId: string): Line | undefined {
    return lines.find((line) => line.publicId === publicId);
}

export function findSequence(
    lines: Line[],
    publicId: string,
): { line: Line; sequence: Sequence } | undefined {
    return lines
        .flatMap((line) =>
            line.sequences.map((sequence) => ({ line, sequence })),
        )
        .find(({ sequence }) => sequence.publicId === publicId);
}

export function findScene(
    lines: Line[],
    publicId: string,
): { line: Line; sequence: Sequence; scene: Scene } | undefined {
    return lines
        .flatMap((line) =>
            line.sequences.flatMap((sequence) =>
                sequence.scenes.map((scene) => ({ line, sequence, scene })),
            ),
        )
        .find(({ scene }) => scene.publicId === publicId);
}
