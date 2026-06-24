<?php

namespace App\Http\Requests\Order;

use App\Models\Game;
use App\Models\Product;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'player_id' => trim((string) $this->input('player_id')),
            'zone_id' => $this->filled('zone_id') ? trim((string) $this->input('zone_id')) : null,
            'customer_name' => $this->filled('customer_name') ? trim((string) $this->input('customer_name')) : null,
            'customer_email' => $this->filled('customer_email') ? trim((string) $this->input('customer_email')) : null,
            'customer_phone' => $this->filled('customer_phone') ? trim((string) $this->input('customer_phone')) : null,
            'payment_method' => strtolower((string) $this->input('payment_method')),
        ]);
    }

    public function rules(): array
    {
        return [
            'game_id' => ['required', 'integer', 'exists:games,id'],
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'player_id' => ['required', 'string', 'max:100'],
            'zone_id' => ['nullable', 'string', 'max:100'],
            'customer_name' => ['nullable', 'string', 'max:100'],
            'customer_email' => ['nullable', 'email', 'max:255'],
            'customer_phone' => ['nullable', 'string', 'max:30'],
            'payment_method' => ['required', Rule::in([
                'manual_transfer',
                'manual_ewallet',
                'cash',
                // Retained only for orders created by older clients; no automatic integration exists.
                'qris',
                'bank_transfer',
                'ewallet',
            ])],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $game = Game::query()->find($this->integer('game_id'));
            $product = Product::query()->find($this->integer('product_id'));

            if (! $game || ! $game->is_active) {
                $validator->errors()->add('game_id', 'Game tidak tersedia untuk transaksi.');
            }

            if (! $product || ! $product->is_active) {
                $validator->errors()->add('product_id', 'Produk tidak tersedia untuk transaksi.');
            }

            if ($game && $product && $product->game_id !== $game->id) {
                $validator->errors()->add('product_id', 'Produk tidak sesuai dengan game yang dipilih.');
            }

            if ($game?->requires_zone_id && blank($this->input('zone_id'))) {
                $validator->errors()->add('zone_id', sprintf('%s wajib diisi.', $game->zone_id_label ?: 'Zone ID'));
            }
        });
    }
}
