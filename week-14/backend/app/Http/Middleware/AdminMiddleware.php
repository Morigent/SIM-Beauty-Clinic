<?php

namespace App\Http\Middleware;

use App\DTOs\Responses\ApiResponseDTO;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->attributes->get('auth_user');
        if (!$user || $user->role !== 'admin') {
            return ApiResponseDTO::error('Akses ditolak. Hanya admin yang dapat melakukan aksi ini.', null, 403);
        }

        return $next($request);
    }
}
