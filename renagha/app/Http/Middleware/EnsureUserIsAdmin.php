<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()?->isAdmin()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Akses administrator diperlukan.',
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
