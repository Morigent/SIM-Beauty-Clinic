<?php

namespace App\Http\Middleware;

use App\DTOs\Responses\ApiResponseDTO;
use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ApiTokenMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken();
        if (!$token) {
            return ApiResponseDTO::error('Silakan login terlebih dahulu.', null, 401);
        }

        $user = User::where('api_token', $token)->first();
        if (!$user) {
            return ApiResponseDTO::error('Sesi login tidak valid atau sudah berakhir.', null, 401);
        }

        $request->attributes->set('auth_user', $user);

        return $next($request);
    }
}
