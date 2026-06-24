<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Validation\ValidationException;

class OrderStatusService
{
    private const ORDER_TRANSITIONS = [
        'pending' => ['processing', 'cancelled'],
        'processing' => ['success', 'failed', 'cancelled'],
        'success' => [],
        'failed' => [],
        'cancelled' => [],
    ];

    private const PAYMENT_TRANSITIONS = [
        'unpaid' => ['paid', 'expired'],
        'paid' => ['refunded'],
        'expired' => [],
        'refunded' => [],
    ];

    public function update(Order $order, array $attributes): Order
    {
        $nextOrderStatus = $attributes['order_status'] ?? $order->order_status;
        $nextPaymentStatus = $attributes['payment_status'] ?? $order->payment_status;

        $this->assertTransition(
            current: $order->order_status,
            next: $nextOrderStatus,
            transitions: self::ORDER_TRANSITIONS,
            field: 'order_status',
        );

        $this->assertTransition(
            current: $order->payment_status,
            next: $nextPaymentStatus,
            transitions: self::PAYMENT_TRANSITIONS,
            field: 'payment_status',
        );

        if (in_array($nextOrderStatus, ['processing', 'success'], true) && $nextPaymentStatus !== 'paid') {
            throw ValidationException::withMessages([
                'order_status' => 'Pesanan hanya dapat diproses atau diselesaikan setelah pembayaran berstatus paid.',
            ]);
        }

        if ($nextPaymentStatus === 'refunded' && $nextOrderStatus === 'success') {
            throw ValidationException::withMessages([
                'payment_status' => 'Pesanan yang telah selesai tidak dapat ditandai refunded melalui endpoint ini.',
            ]);
        }

        $order->fill($attributes);

        if ($nextPaymentStatus === 'paid' && ! $order->paid_at) {
            $order->paid_at = now();
        }

        if ($nextOrderStatus === 'success' && ! $order->completed_at) {
            $order->completed_at = now();
        }

        if (in_array($nextOrderStatus, ['success', 'failed', 'cancelled'], true)) {
            $order->expires_at = null;
        }

        $order->save();

        return $order->fresh(['game', 'product']);
    }

    private function assertTransition(string $current, string $next, array $transitions, string $field): void
    {
        if ($current === $next) {
            return;
        }

        if (! in_array($next, $transitions[$current] ?? [], true)) {
            throw ValidationException::withMessages([
                $field => sprintf('Perubahan status dari %s ke %s tidak diizinkan.', $current, $next),
            ]);
        }
    }
}
