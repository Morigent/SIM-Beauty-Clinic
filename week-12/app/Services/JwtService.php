<?php

namespace App\Services;

use App\Models\User;

class JwtService
{
    /**
     * Dapatkan secret key untuk enkripsi signature JWT
     */
    protected static function getSecret(): string
    {
        return env('JWT_SECRET', env('APP_KEY', 'clinic_week10_jwt_secret_key_1234567890'));
    }

    /**
     * Dapatkan masa aktif token dalam menit
     */
    public static function getTtlMinutes(): int
    {
        return (int) env('JWT_TTL', 60);
    }

    /**
     * Generate standard RFC 7519 JSON Web Token (HS256)
     */
    public static function generateToken(User $user, ?int $ttlMinutes = null): string
    {
        $ttl = $ttlMinutes ?? self::getTtlMinutes();
        $issuedAt = time();
        $expireAt = $issuedAt + ($ttl * 60);

        // Header
        $header = [
            'alg' => 'HS256',
            'typ' => 'JWT',
        ];

        // Payload
        $payload = [
            'iss' => 'clinic-api',
            'sub' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role ?? 'user',
            'iat' => $issuedAt,
            'exp' => $expireAt,
        ];

        $encodedHeader = self::base64UrlEncode(json_encode($header));
        $encodedPayload = self::base64UrlEncode(json_encode($payload));

        $signature = hash_hmac('sha256', "$encodedHeader.$encodedPayload", self::getSecret(), true);
        $encodedSignature = self::base64UrlEncode($signature);

        return "$encodedHeader.$encodedPayload.$encodedSignature";
    }

    /**
     * Verifikasi dan decode token JWT
     * Mengembalikan payload array jika valid, atau null jika gagal/kedaluwarsa.
     */
    public static function verifyToken(string $token): ?array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        [$encodedHeader, $encodedPayload, $encodedSignature] = $parts;

        // Validasi signature dengan timing-attack safe comparison
        $expectedSignature = hash_hmac('sha256', "$encodedHeader.$encodedPayload", self::getSecret(), true);
        $actualSignature = self::base64UrlDecode($encodedSignature);

        if (!hash_equals($expectedSignature, $actualSignature)) {
            return null;
        }

        $payload = json_decode(self::base64UrlDecode($encodedPayload), true);
        if (!is_array($payload)) {
            return null;
        }

        // Validasi waktu kedaluwarsa (exp)
        if (isset($payload['exp']) && $payload['exp'] < time()) {
            return null; // Token kedaluwarsa
        }

        return $payload;
    }

    /**
     * Helper Base64Url Encode
     */
    public static function base64UrlEncode(string $data): string
    {
        return str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($data));
    }

    /**
     * Helper Base64Url Decode
     */
    public static function base64UrlDecode(string $data): string
    {
        $remainder = strlen($data) % 4;
        if ($remainder) {
            $data .= str_repeat('=', 4 - $remainder);
        }
        return (string) base64_decode(str_replace(['-', '_'], ['+', '/'], $data));
    }
}
