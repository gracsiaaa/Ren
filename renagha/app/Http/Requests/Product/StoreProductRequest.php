<?php

namespace App\Http\Requests\Product;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'game_id' => ['required', 'integer', 'exists:games,id'],
            'sku' => ['nullable', 'string', 'max:80', Rule::unique('products', 'sku')],
            'name' => ['required', 'string', 'max:255'],
            'nominal' => ['nullable', 'string', 'max:100'],
            'price' => ['required', 'numeric', 'min:0.01'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
