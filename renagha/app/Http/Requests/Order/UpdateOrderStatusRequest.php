<?php

namespace App\Http\Requests\Order;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateOrderStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'order_status' => ['sometimes', Rule::in(['pending', 'processing', 'success', 'failed', 'cancelled'])],
            'payment_status' => ['sometimes', Rule::in(['unpaid', 'paid', 'expired', 'refunded'])],
            'payment_reference' => ['sometimes', 'nullable', 'string', 'max:255'],
            'failure_reason' => ['sometimes', 'nullable', 'string', 'max:1000'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if (! $this->hasAny(['order_status', 'payment_status', 'payment_reference', 'failure_reason'])) {
                $validator->errors()->add('payload', 'Minimal satu data status harus dikirim.');
            }
        });
    }
}
