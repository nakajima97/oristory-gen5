import type { CharacterField } from '@/features/character/presentational/CharacterDetailPage';

/** 未記入の項目は空文字にする。null を渡すと、すべての欄が空になる */
export function characterFormValues(
    character: App.Data.Character.CharacterData | null,
): Record<CharacterField, string> {
    return {
        name: character?.name ?? '',
        ageAndAppearance: character?.ageAndAppearance ?? '',
        personality: character?.personality ?? '',
        goal: character?.goal ?? '',
        motivation: character?.motivation ?? '',
        flaw: character?.flaw ?? '',
        secret: character?.secret ?? '',
        backstory: character?.backstory ?? '',
        speechStyle: character?.speechStyle ?? '',
        memo: character?.memo ?? '',
    };
}
