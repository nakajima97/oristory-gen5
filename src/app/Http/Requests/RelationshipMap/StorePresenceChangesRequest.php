<?php

namespace App\Http\Requests\RelationshipMap;

use App\Application\RelationshipMap\RecordPresenceChangesInput;
use Illuminate\Foundation\Http\FormRequest;

class StorePresenceChangesRequest extends FormRequest
{
    /**
     * position と characters の要素の形式は確かめない。形式が違う値は、存在しない値と同じく 404 にするため
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'position' => ['required'],
            'type' => ['required', 'in:entrance,exit'],
            'characters' => ['required', 'array'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'position.required' => '位置を選んでください',
            'type.required' => '登場か退場を選んでください',
            'type.in' => '登場か退場を選んでください',
            'characters.required' => '登場人物を選んでください',
            'characters.array' => '登場人物を選んでください',
        ];
    }

    public function toInput(string $storyPublicId): RecordPresenceChangesInput
    {
        return new RecordPresenceChangesInput(
            userId: (int) $this->user()?->getAuthIdentifier(),
            storyPublicId: $storyPublicId,
            position: $this->toPublicId($this->input('position')),
            type: $this->input('type') === 'entrance' ? 'entrance' : 'exit',
            characterPublicIds: array_map($this->toPublicId(...), array_values((array) $this->input('characters'))),
        );
    }

    private function toPublicId(mixed $value): string
    {
        return is_scalar($value) ? (string) $value : '';
    }
}
