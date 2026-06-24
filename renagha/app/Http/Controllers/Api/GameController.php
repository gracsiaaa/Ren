<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Game\StoreGameRequest;
use App\Http\Requests\Game\UpdateGameRequest;
use App\Http\Resources\GameResource;
use App\Models\Game;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class GameController extends Controller
{
    public function index(): JsonResponse
    {
        $games = Game::query()
            ->active()
            ->with(['products' => fn ($query) => $query->active()->orderBy('price')])
            ->orderByDesc('is_popular')
            ->orderBy('name')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => GameResource::collection($games),
        ]);
    }

    public function show(Game $game): JsonResponse
    {
        abort_unless($game->is_active, Response::HTTP_NOT_FOUND);

        $game->load(['products' => fn ($query) => $query->active()->orderBy('price')]);

        return response()->json([
            'status' => 'success',
            'data' => new GameResource($game),
        ]);
    }

    public function adminIndex(): JsonResponse
    {
        $games = Game::query()
            ->with(['products' => fn ($query) => $query->orderBy('price')])
            ->withCount(['products', 'orders'])
            ->orderByDesc('is_popular')
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => GameResource::collection($games),
        ]);
    }

    public function store(StoreGameRequest $request): JsonResponse
    {
        $game = Game::create($this->payload($request));

        return response()->json([
            'status' => 'success',
            'message' => 'Game berhasil ditambahkan.',
            'data' => new GameResource($game),
        ], Response::HTTP_CREATED);
    }

    public function update(UpdateGameRequest $request, Game $game): JsonResponse
    {
        $game->update($this->payload($request, $game));

        return response()->json([
            'status' => 'success',
            'message' => 'Game berhasil diperbarui.',
            'data' => new GameResource($game->fresh()),
        ]);
    }

    public function destroy(Game $game): JsonResponse
    {
        if ($game->products()->exists() || $game->orders()->exists()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Game yang telah memiliki produk atau transaksi tidak dapat dihapus. Nonaktifkan game sebagai gantinya.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $this->deleteManagedImage($game->image_url);
        $game->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Game berhasil dihapus.',
        ]);
    }

    private function payload(StoreGameRequest|UpdateGameRequest $request, ?Game $existing = null): array
    {
        $data = $request->safe()->except(['image', 'remove_image']);

        if (array_key_exists('slug', $data) && blank($data['slug'])) {
            unset($data['slug']);
        }

        if (array_key_exists('user_id_label', $data) && blank($data['user_id_label'])) {
            $data['user_id_label'] = 'User ID';
        }

        foreach (['requires_zone_id', 'is_active', 'is_popular'] as $booleanField) {
            if (array_key_exists($booleanField, $data)) {
                $data[$booleanField] = filter_var($data[$booleanField], FILTER_VALIDATE_BOOLEAN);
            }
        }

        $requiresZoneId = $data['requires_zone_id'] ?? $existing?->requires_zone_id ?? false;
        if (! $requiresZoneId) {
            $data['zone_id_label'] = null;
        } elseif (array_key_exists('zone_id_label', $data) && blank($data['zone_id_label'])) {
            $data['zone_id_label'] = 'Zone ID';
        }

        if ($request->boolean('remove_image')) {
            if ($existing) {
                $this->deleteManagedImage($existing->image_url);
            }
            $data['image_url'] = null;
        }

        if ($request->hasFile('image')) {
            if ($existing) {
                $this->deleteManagedImage($existing->image_url);
            }

            $path = $request->file('image')->store('games', 'public');
            $data['image_url'] = 'storage/'.$path;
        }

        return $data;
    }

    private function deleteManagedImage(?string $imageUrl): void
    {
        if (blank($imageUrl)) {
            return;
        }

        $path = ltrim(parse_url($imageUrl, PHP_URL_PATH) ?: $imageUrl, '/');
        if (Str::startsWith($path, 'storage/games/')) {
            Storage::disk('public')->delete(Str::after($path, 'storage/'));
        }
    }
}
