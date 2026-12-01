<?php

namespace App\DTOs\Responses;

use JsonSerializable;

readonly class AuthResponseDTO implements JsonSerializable
{
    public function __construct(
        public string $token,
        public string $tokenType,
        public int $expiresInSeconds,
        public UserResponseDTO $user,
    ) {}

    public function toArray(): array
    {
        return [
            'access_token' => $this->token,
            'token_type' => $this->tokenType,
            'expires_in' => $this->expiresInSeconds,
            'user' => $this->user->toArray(),
        ];
    }

    public function jsonSerialize(): array
    {
        return $this->toArray();
    }
}
