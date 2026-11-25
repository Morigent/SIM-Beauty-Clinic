<?php

namespace App\DTOs\Requests;

use Illuminate\Http\Request;

readonly class ServiceRequestDTO
{
    public function __construct(
        public string $name,
        public string $description,
        public string $status,
        public string $image,
    ) {}

    public static function fromRequest(Request $request, ?string $defaultImage = null): self
    {
        return new self(
            name: (string) $request->input('name'),
            description: (string) $request->input('description'),
            status: (string) ($request->input('status') ?? 'available'),
            image: (string) ($request->input('image') ?? ($defaultImage ?? '/assets/images/treatment.jpg')),
        );
    }

    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'description' => $this->description,
            'status' => $this->status,
            'image' => $this->image,
        ];
    }
}
