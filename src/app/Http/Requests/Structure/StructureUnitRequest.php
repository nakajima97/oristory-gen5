<?php

namespace App\Http\Requests\Structure;

use Illuminate\Foundation\Http\FormRequest;

abstract class StructureUnitRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'summary' => ['required', 'string', 'max:255'],
            'detail' => ['nullable', 'string', 'max:10000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'summary.required' => '概要を入力してください',
            'summary.string' => '概要を入力してください',
            'summary.max' => '概要は255文字以内で入力してください',
            'detail.max' => '詳細は10,000文字以内で入力してください',
        ];
    }

    protected function userId(): int
    {
        return (int) $this->user()?->getAuthIdentifier();
    }

    protected function unitSummary(): string
    {
        return $this->string('summary')->toString();
    }

    protected function unitDetail(): ?string
    {
        return $this->filled('detail') ? $this->string('detail')->toString() : null;
    }
}
