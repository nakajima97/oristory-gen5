type ChangeCounts = {
    presenceChangeCount: number;
    relationshipChangeCount: number;
};

function sumChangeCounts(units: ChangeCounts[]): ChangeCounts {
    return {
        presenceChangeCount: units.reduce(
            (sum, unit) => sum + unit.presenceChangeCount,
            0,
        ),
        relationshipChangeCount: units.reduce(
            (sum, unit) => sum + unit.relationshipChangeCount,
            0,
        ),
    };
}

/** シークエンスと、中のシーンに記録した変化の、種類ごとの件数の合計 */
export function countSequenceChanges(
    sequence: App.Data.Structure.SequenceData,
): ChangeCounts {
    return sumChangeCounts([sequence, ...sequence.scenes]);
}

/** ラインと、中のシークエンス・シーンすべてに記録した変化の、種類ごとの件数の合計 */
export function countLineChanges(
    line: App.Data.Structure.LineData,
): ChangeCounts {
    return sumChangeCounts([line, ...line.sequences.map(countSequenceChanges)]);
}
