<?php

namespace App\Http\Requests\Structure;

use App\Application\Structure\MoveSceneInput;
use Illuminate\Foundation\Http\FormRequest;

class MoveSceneRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'sequence' => ['required', 'string'],
            'after' => ['present', 'nullable', 'string'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'sequence.required' => '動かす先のシークエンスを選び直してください',
            'sequence.string' => '動かす先のシークエンスを選び直してください',
            'after.present' => '動かす先を選び直してください',
            'after.string' => '動かす先を選び直してください',
        ];
    }

    public function toInput(string $storyPublicId, string $scenePublicId): MoveSceneInput
    {
        return new MoveSceneInput(
            userId: (int) $this->user()?->getAuthIdentifier(),
            storyPublicId: $storyPublicId,
            scenePublicId: $scenePublicId,
            destinationSequencePublicId: $this->string('sequence')->toString(),
            afterPublicId: $this->filled('after') ? $this->string('after')->toString() : null,
        );
    }
}
