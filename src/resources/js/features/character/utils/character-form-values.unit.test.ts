import { expect, test } from 'vite-plus/test';
import { characterFormValues } from '@/features/character/utils/character-form-values';

const emptyValues = {
    name: '',
    ageAndAppearance: '',
    personality: '',
    goal: '',
    motivation: '',
    flaw: '',
    secret: '',
    backstory: '',
    speechStyle: '',
    memo: '',
};

test('null を渡すと、すべての欄が空になる', () => {
    expect(characterFormValues(null)).toEqual(emptyValues);
});

test('未記入の項目は空になり、公開 ID は含まない', () => {
    expect(
        characterFormValues({
            publicId: 'C8vKp3TzRw6YnJ1bQx5Lg',
            name: '灯台守',
            ageAndAppearance: null,
            personality: '物静か',
            goal: null,
            motivation: null,
            flaw: null,
            secret: null,
            backstory: null,
            speechStyle: null,
            memo: null,
        }),
    ).toEqual({ ...emptyValues, name: '灯台守', personality: '物静か' });
});
