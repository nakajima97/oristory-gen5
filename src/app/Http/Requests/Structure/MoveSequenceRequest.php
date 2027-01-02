<?php

namespace App\Http\Requests\Structure;

use App\Application\Structure\MoveSequenceInput;
use Illuminate\Foundation\Http\FormRequest;

class MoveSequenceRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'line' => ['required', 'string'],
            'after' => ['present', 'nullable', 'string'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'line.required' => '動かす先のラインを選び直してください',
            'line.string' => '動かす先のラインを選び直してください',
            'after.present' => '動かす先を選び直してください',
            'after.string' => '動かす先を選び直してください',
        ];
    }

    public function toInput(string $storyPublicId, string $sequencePublicId): MoveSequenceInput
    {
        return new MoveSequenceInput(
            userId: (int) $this->user()?->getAuthIdentifier(),
            storyPublicId: $storyPublicId,
            sequencePublicId: $sequencePublicId,
            destinationLinePublicId: $this->string('line')->toString(),
            afterPublicId: $this->filled('after') ? $this->string('after')->toString() : null,
        );
    }
}
