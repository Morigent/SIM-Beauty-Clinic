<?php

namespace App\Http\Controllers\Api;

use App\DTOs\Responses\ApiResponseDTO;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $email = trim((string) $request->input('email'));
        $password = (string) $request->input('password');

        $errors = [];
        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors['email'][] = 'Email wajib diisi dengan format yang valid.';
        }
        if ($password === '') {
            $errors['password'][] = 'Password wajib diisi.';
        }
        if ($errors !== []) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi login gagal.',
                'code' => 422,
                'data' => null,
                'errors' => $errors,
            ], 422);
        }

        $user = User::where('email', $email)->first();
        if (!$user || !Hash::check($password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Email atau password salah.',
                'code' => 401,
                'data' => null,
                'errors' => ['email' => ['Email atau password tidak sesuai.']],
            ], 401);
        }

        $token = Str::random(64);
        $user->forceFill(['api_token' => $token])->save();

        return ApiResponseDTO::success('Login berhasil.', [
            'token' => $token,
            'user' => $this->userPayload($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->attributes->get('auth_user');

        return ApiResponseDTO::success('Data pengguna berhasil diambil.', $this->userPayload($user));
    }

    public function logout(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->attributes->get('auth_user');
        $user->forceFill(['api_token' => null])->save();

        return ApiResponseDTO::success('Logout berhasil.');
    }

    private function userPayload(User $user): array
    {
        return [
            'id' => (int) $user->id,
            'name' => (string) $user->name,
            'email' => (string) $user->email,
            'role' => (string) $user->role,
        ];
    }
}
