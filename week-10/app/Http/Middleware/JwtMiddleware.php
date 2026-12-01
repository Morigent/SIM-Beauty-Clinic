<?php

namespace App\Http\Middleware;

use App\DTOs\Responses\ApiResponseDTO;
use App\Models\User;
use App\Services\JwtService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class JwtMiddleware
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $authHeader = $request->header('Authorization');

        if (!$authHeader || !preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
            return ApiResponseDTO::error(
                'Akses ditolak. Token JWT (Bearer Token) tidak ditemukan pada header Authorization.',
                ['error' => 'Missing Bearer Token in Authorization header'],
                401
            );
        }

        $jwtToken = trim($matches[1]);
        $payload = JwtService::verifyToken($jwtToken);

        if (!$payload || empty($payload['sub'])) {
            return ApiResponseDTO::error(
                'Token JWT tidak valid atau sudah kedaluwarsa. Silakan login kembali.',
                ['error' => 'Invalid or expired JWT token'],
                401
            );
        }

        // Ambil data user asli dari database berdasarkan 'sub' (User ID) pada token JWT
        $user = User::find($payload['sub']);

        if (!$user) {
            return ApiResponseDTO::error(
                'Pengguna terkait token JWT ini tidak ditemukan di database.',
                ['error' => 'User not found in database'],
                401
            );
        }

        // Bind user yang terautentikasi ke Request Laravel
        $request->setUserResolver(fn() => $user);
        $request->attributes->set('jwt_payload', $payload);

        return $next($request);
    }
}
