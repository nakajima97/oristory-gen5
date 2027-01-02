/** シークエンスと、中のシーンの登場・退場の件数の合計 */
export function countSequencePresenceChanges({
    presenceChangeCount,
    scenes,
}: App.Data.Structure.SequenceData): number {
    return scenes.reduce(
        (sum, scene) => sum + scene.presenceChangeCount,
        presenceChangeCount,
    );
}

/** ラインと、中のシークエンス・シーンすべての登場・退場の件数の合計 */
export function countLinePresenceChanges({
    presenceChangeCount,
    sequences,
}: App.Data.Structure.LineData): number {
    return sequences.reduce(
        (sum, sequence) => sum + countSequencePresenceChanges(sequence),
        presenceChangeCount,
    );
}
