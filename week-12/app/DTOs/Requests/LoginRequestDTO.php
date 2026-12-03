<?php

namespace App\DTOs\Requests;

use Illuminate\Http\Request;

readonly class LoginRequestDTO
{
    public function __construct(
        public string $email,
        public string $password,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            email: (string) $request->input('email'),
            password: (string) $request->input('password'),
        );
    }
}
