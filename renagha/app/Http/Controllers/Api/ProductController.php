<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\StoreProductRequest;
use App\Http\Requests\Product\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Game;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'game_id' => ['nullable', 'integer', 'exists:games,id'],
        ]);

        $products = Product::query()
            ->active()
            ->whereHas('game', fn ($query) => $query->active())
            ->when($request->filled('game_id'), fn ($query) => $query->where('game_id', $request->integer('game_id')))
            ->with('game')
            ->orderBy('price')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => ProductResource::collection($products),
        ]);
    }

    public function forGame(Game $game): JsonResponse
    {
        abort_unless($game->is_active, Response::HTTP_NOT_FOUND);

        $products = $game->products()
            ->active()
            ->orderBy('price')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => ProductResource::collection($products),
        ]);
    }

    public function adminIndex(): JsonResponse
    {
        $products = Product::query()
            ->with('game')
            ->withCount('orders')
            ->latest()
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => ProductResource::collection($products),
        ]);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $product = Product::create($this->payload($request->validated()));
        $product->load('game');

        return response()->json([
            'status' => 'success',
            'message' => 'Produk berhasil ditambahkan.',
            'data' => new ProductResource($product),
        ], Response::HTTP_CREATED);
    }

    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $product->update($this->payload($request->validated()));
        $product->load('game');

        return response()->json([
            'status' => 'success',
            'message' => 'Produk berhasil diperbarui.',
            'data' => new ProductResource($product->fresh('game')),
        ]);
    }

    public function destroy(Product $product): JsonResponse
    {
        if ($product->orders()->exists()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk yang telah memiliki transaksi tidak dapat dihapus. Nonaktifkan produk sebagai gantinya.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $product->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Produk berhasil dihapus.',
        ]);
    }

    private function payload(array $data): array
    {
        if (array_key_exists('sku', $data) && blank($data['sku'])) {
            unset($data['sku']);
        }

        if (array_key_exists('is_active', $data)) {
            $data['is_active'] = filter_var($data['is_active'], FILTER_VALIDATE_BOOLEAN);
        }

        return $data;
    }
}
