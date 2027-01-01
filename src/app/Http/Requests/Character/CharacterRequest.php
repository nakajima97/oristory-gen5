<?php

namespace App\Http\Requests\Character;

use App\Application\Character\CharacterProfileInput;
use Illuminate\Foundation\Http\FormRequest;

abstract class CharacterRequest extends FormRequest
{
    /** 名前以外の項目 => 画面での項目名 */
    private const TEXT_FIELD_LABELS = [
        'ageAndAppearance' => '年齢・外見',
        'personality' => '性格',
        'goal' => '目的',
        'motivation' => '動機',
        'flaw' => '欠点・弱点',
        'secret' => '秘密',
        'backstory' => '背景・過去',
        'speechStyle' => '口調',
        'memo' => '自由メモ',
    ];

    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            ...array_map(fn (): array => ['nullable', 'string', 'max:10000'], self::TEXT_FIELD_LABELS),
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        $messages = [
            'name.required' => '名前を入力してください',
            'name.string' => '名前を入力してください',
            'name.max' => '名前は100文字以内で入力してください',
        ];

        foreach (self::TEXT_FIELD_LABELS as $field => $label) {
            $messages["{$field}.max"] = "{$label}は10,000文字以内で入力してください";
        }

        return $messages;
    }

    protected function userId(): int
    {
        return (int) $this->user()?->getAuthIdentifier();
    }

    protected function profile(): CharacterProfileInput
    {
        return new CharacterProfileInput(
            name: $this->string('name')->toString(),
            ageAndAppearance: $this->text('ageAndAppearance'),
            personality: $this->text('personality'),
            goal: $this->text('goal'),
            motivation: $this->text('motivation'),
            flaw: $this->text('flaw'),
            secret: $this->text('secret'),
            backstory: $this->text('backstory'),
            speechStyle: $this->text('speechStyle'),
            memo: $this->text('memo'),
        );
    }

    private function text(string $field): ?string
    {
        return $this->filled($field) ? $this->string($field)->toString() : null;
    }
}
