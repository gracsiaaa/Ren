<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Game;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;

class AdminDashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $orders = Order::query();

        $recentOrders = (clone $orders)
            ->with(['game', 'product'])
            ->latest()
            ->limit(5)
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => [
                'summary' => [
                    'games' => Game::query()->count(),
                    'active_games' => Game::query()->active()->count(),
                    'products' => Product::query()->count(),
                    'active_products' => Product::query()->active()->count(),
                    'orders' => (clone $orders)->count(),
                    'unpaid_orders' => (clone $orders)->where('payment_status', 'unpaid')->count(),
                    'processing_orders' => (clone $orders)->where('order_status', 'processing')->count(),
                    'paid_revenue' => (float) (clone $orders)->where('payment_status', 'paid')->sum('amount'),
                ],
                'recent_orders' => OrderResource::collection($recentOrders),
            ],
        ]);
    }
}
