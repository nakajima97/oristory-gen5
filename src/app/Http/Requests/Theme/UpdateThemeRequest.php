<?php

namespace App\Http\Requests\Theme;

use App\Application\Theme\SaveThemeInput;
use Illuminate\Foundation\Http\FormRequest;

class UpdateThemeRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'summary' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:10000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'summary.max' => '一言でのまとめは100文字以内で入力してください',
            'description.max' => '詳しい説明は10,000文字以内で入力してください',
        ];
    }

    public function toInput(string $storyPublicId): SaveThemeInput
    {
        return new SaveThemeInput(
            userId: (int) $this->user()?->getAuthIdentifier(),
            storyPublicId: $storyPublicId,
            summary: $this->textOrNull('summary'),
            description: $this->textOrNull('description'),
        );
    }

    private function textOrNull(string $key): ?string
    {
        return $this->filled($key) ? $this->string($key)->toString() : null;
    }
}
