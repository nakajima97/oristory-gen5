<?php

namespace App\Http\Requests\Term;

use Illuminate\Foundation\Http\FormRequest;

abstract class TermRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'reading' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:10000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => '名前を入力してください',
            'name.string' => '名前を入力してください',
            'name.max' => '名前は100文字以内で入力してください',
            'reading.max' => '読みは100文字以内で入力してください',
            'description.max' => '説明は10,000文字以内で入力してください',
        ];
    }

    protected function userId(): int
    {
        return (int) $this->user()?->getAuthIdentifier();
    }

    protected function termName(): string
    {
        return $this->string('name')->toString();
    }

    protected function termReading(): ?string
    {
        return $this->filled('reading') ? $this->string('reading')->toString() : null;
    }

    protected function termDescription(): ?string
    {
        return $this->filled('description') ? $this->string('description')->toString() : null;
    }
}
