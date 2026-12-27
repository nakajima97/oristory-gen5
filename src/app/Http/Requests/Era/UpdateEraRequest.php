<?php

namespace App\Http\Requests\Era;

use App\Application\Era\SaveEraInput;
use Illuminate\Foundation\Http\FormRequest;

class UpdateEraRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'description' => ['nullable', 'string', 'max:10000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'description.max' => '説明は10,000文字以内で入力してください',
        ];
    }

    public function toInput(string $storyPublicId): SaveEraInput
    {
        return new SaveEraInput(
            userId: (int) $this->user()?->getAuthIdentifier(),
            storyPublicId: $storyPublicId,
            description: $this->filled('description') ? $this->string('description')->toString() : null,
        );
    }
}
