<?php

namespace App\Http\Requests\RelationshipMap;

use App\Application\RelationshipMap\RecordRelationshipChangeInput;
use Illuminate\Foundation\Http\FormRequest;

class StoreRelationshipChangeRequest extends FormRequest
{
    /**
     * position・source・target の形式は確かめない。形式が違う値は、存在しない値と同じく 404 にするため
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'position' => ['required'],
            'type' => ['required', 'in:set,end'],
            'source' => ['required'],
            'target' => ['required', 'different:source'],
            'label' => ['exclude_unless:type,set', 'required', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'position.required' => '位置を選んでください',
            'type.required' => '関係の変化の種類を選んでください',
            'type.in' => '関係の変化の種類を選んでください',
            'source.required' => '誰からの関係かを選んでください',
            'target.required' => '誰への関係かを選んでください',
            'target.different' => '別の人物を選んでください',
            'label.required' => '関係を入力してください',
            'label.string' => '関係を入力してください',
            'label.max' => '関係は255文字以内で入力してください',
        ];
    }

    public function toInput(string $storyPublicId): RecordRelationshipChangeInput
    {
        return new RecordRelationshipChangeInput(
            userId: (int) $this->user()?->getAuthIdentifier(),
            storyPublicId: $storyPublicId,
            position: $this->toPublicId('position'),
            sourcePublicId: $this->toPublicId('source'),
            targetPublicId: $this->toPublicId('target'),
            label: $this->input('type') === 'set' ? $this->string('label')->toString() : null,
        );
    }

    private function toPublicId(string $key): string
    {
        $value = $this->input($key);

        return is_scalar($value) ? (string) $value : '';
    }
}
