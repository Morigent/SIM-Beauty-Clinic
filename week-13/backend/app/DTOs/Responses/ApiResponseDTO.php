<?php

namespace App\DTOs\Responses;

use Illuminate\Http\JsonResponse;
use JsonSerializable;

readonly class ApiResponseDTO implements JsonSerializable
{
    public function __construct(
        public bool $success,
        public string $message,
        public mixed $data = null,
        public int $code = 200,
    ) {}

    public static function success(string $message, mixed $data = null, int $code = 200): JsonResponse
    {
        $dto = new self(true, $message, $data, $code);
        return response()->json($dto, $code);
    }

    public static function error(string $message, mixed $errors = null, int $code = 400): JsonResponse
    {
        $dto = new self(false, $message, $errors, $code);
        return response()->json($dto, $code);
    }

    public function toArray(): array
    {
        $payload = [
            'success' => $this->success,
            'message' => $this->message,
            'code' => $this->code,
        ];

        if ($this->data !== null) {
            $payload['data'] = $this->data;
        }

        return $payload;
    }

    public function jsonSerialize(): array
    {
        return $this->toArray();
    }
}
