<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\StoreOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Game;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

class OrderController extends Controller
{
    public function store(StoreOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $order = DB::transaction(function () use ($request, $validated): Order {
            $game = Game::query()->lockForUpdate()->findOrFail($validated['game_id']);
            $product = Product::query()->lockForUpdate()->findOrFail($validated['product_id']);

            if (! $game->is_active || ! $product->is_active || $product->game_id !== $game->id) {
                throw ValidationException::withMessages([
                    'product_id' => 'Produk atau game tidak lagi tersedia untuk transaksi.',
                ]);
            }

            return Order::create([
                'order_number' => $this->generateOrderNumber(),
                'user_id' => $request->user()?->id,
                'game_id' => $game->id,
                'product_id' => $product->id,
                'game_name' => $game->name,
                'product_name' => $product->name,
                'product_sku' => $product->sku,
                'product_nominal' => $product->nominal,
                'player_id' => $validated['player_id'],
                'zone_id' => $validated['zone_id'] ?? null,
                'customer_name' => $validated['customer_name'] ?? null,
                'customer_email' => $validated['customer_email'] ?? null,
                'customer_phone' => $validated['customer_phone'] ?? null,
                'payment_method' => $validated['payment_method'],
                'amount' => $product->price,
                'payment_status' => 'unpaid',
                'order_status' => 'pending',
                'expires_at' => now()->addMinutes(30),
            ]);
        });

        $order->load(['game', 'product']);

        return response()->json([
            'status' => 'success',
            'message' => 'Pesanan berhasil dibuat dan menunggu pembayaran.',
            'data' => new OrderResource($order),
        ], Response::HTTP_CREATED);
    }

    public function show(Order $order): JsonResponse
    {
        $order->loadMissing(['game', 'product']);

        return response()->json([
            'status' => 'success',
            'data' => new OrderResource($order),
        ]);
    }

    private function generateOrderNumber(): string
    {
        do {
            $orderNumber = sprintf('TOP-%s-%s', now()->format('Ymd'), strtoupper(Str::random(8)));
        } while (Order::query()->where('order_number', $orderNumber)->exists());

        return $orderNumber;
    }
}
