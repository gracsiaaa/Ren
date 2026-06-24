<?php

use App\Http\Controllers\Api\Admin\AdminDashboardController;
use App\Http\Controllers\Api\Admin\AdminOrderController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\GameController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json([
    'status' => 'success',
    'message' => 'Renagha API is running.',
]));

Route::prefix('auth')->middleware('throttle:auth')->group(function (): void {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

Route::get('/games', [GameController::class, 'index']);
Route::get('/games/{game:slug}', [GameController::class, 'show']);
Route::get('/games/{game:slug}/products', [ProductController::class, 'forGame']);
Route::get('/products', [ProductController::class, 'index']);

Route::post('/orders', [OrderController::class, 'store'])->middleware('throttle:orders');
Route::get('/orders/{order:order_number}', [OrderController::class, 'show'])->middleware('throttle:orders');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    Route::prefix('admin')->middleware('admin')->group(function (): void {
        Route::get('/dashboard', [AdminDashboardController::class, 'index']);

        Route::get('/games', [GameController::class, 'adminIndex']);
        Route::post('/games', [GameController::class, 'store']);
        Route::patch('/games/{game:slug}', [GameController::class, 'update']);
        Route::delete('/games/{game:slug}', [GameController::class, 'destroy']);

        Route::get('/products', [ProductController::class, 'adminIndex']);
        Route::post('/products', [ProductController::class, 'store']);
        Route::patch('/products/{product}', [ProductController::class, 'update']);
        Route::delete('/products/{product}', [ProductController::class, 'destroy']);

        Route::get('/orders', [AdminOrderController::class, 'index']);
        Route::get('/orders/{order:order_number}', [AdminOrderController::class, 'show']);
        Route::patch('/orders/{order:order_number}/status', [AdminOrderController::class, 'updateStatus']);
        Route::delete('/orders/{order:order_number}', [AdminOrderController::class, 'destroy']);
    });
});
