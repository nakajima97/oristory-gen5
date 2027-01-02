<?php

namespace App\Http\Requests\Structure;

use App\Application\Structure\MoveLineInput;
use Illuminate\Foundation\Http\FormRequest;

class MoveLineRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'after' => ['present', 'nullable', 'string'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'after.present' => '動かす先を選び直してください',
            'after.string' => '動かす先を選び直してください',
        ];
    }

    public function toInput(string $storyPublicId, string $linePublicId): MoveLineInput
    {
        return new MoveLineInput(
            userId: (int) $this->user()?->getAuthIdentifier(),
            storyPublicId: $storyPublicId,
            linePublicId: $linePublicId,
            afterPublicId: $this->filled('after') ? $this->string('after')->toString() : null,
        );
    }
}
