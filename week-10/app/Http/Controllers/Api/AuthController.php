<?php

namespace App\Http\Controllers\Api;

use App\DTOs\Requests\LoginRequestDTO;
use App\DTOs\Responses\ApiResponseDTO;
use App\DTOs\Responses\AuthResponseDTO;
use App\DTOs\Responses\UserResponseDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Models\User;
use App\Services\JwtService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * POST /api/auth/login
     * Endpoint login yang memverifikasi kredensial dari database MySQL dan mereturn token JWT.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        // 1. Bungkus input ke dalam Request DTO
        $dto = LoginRequestDTO::fromRequest($request);

        // 2. Ambil user asli dari database berdasarkan email
        $user = User::where('email', $dto->email)->first();

        // 3. Verifikasi user dan kecocokan hash password di database
        if (!$user || !Hash::check($dto->password, $user->password)) {
            return ApiResponseDTO::error('Email atau password salah. Akses ditolak.', null, 401);
        }

        // 4. Terbitkan token JWT menggunakan JwtService
        $token = JwtService::generateToken($user);
        $expiresInSeconds = JwtService::getTtlMinutes() * 60;

        // 5. Kembalikan response terstandarisasi via AuthResponseDTO
        $authResponse = new AuthResponseDTO(
            token: $token,
            tokenType: 'Bearer',
            expiresInSeconds: $expiresInSeconds,
            user: UserResponseDTO::fromModel($user)
        );

        return ApiResponseDTO::success('Login berhasil! Token JWT berhasil diterbitkan.', $authResponse);
    }

    /**
     * GET /api/auth/me
     * Endpoint untuk TESTING autentikasi JWT.
     * Mengambil data pengguna saat ini dari database berdasarkan sub (ID) pada JWT token.
     */
    public function me(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return ApiResponseDTO::success(
            'Autentikasi JWT valid! Profil pengguna berhasil diambil dari database.',
            UserResponseDTO::fromModel($user)
        );
    }

    /**
     * POST /api/auth/logout
     */
    public function logout(Request $request): JsonResponse
    {
        return ApiResponseDTO::success('Logout berhasil. Token JWT telah dinonaktifkan di sisi client.');
    }
}
