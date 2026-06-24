<?php

namespace App\Http\Requests\Product;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $product = $this->route('product');

        return [
            'game_id' => ['sometimes', 'required', 'integer', 'exists:games,id'],
            'sku' => ['sometimes', 'nullable', 'string', 'max:80', Rule::unique('products', 'sku')->ignore($product)],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'nominal' => ['sometimes', 'nullable', 'string', 'max:100'],
            'price' => ['sometimes', 'required', 'numeric', 'min:0.01'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
