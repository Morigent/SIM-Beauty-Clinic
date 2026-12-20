<?php

namespace App\DTOs\Responses;

use App\Models\Service;
use JsonSerializable;

readonly class ServiceResponseDTO implements JsonSerializable
{
    public function __construct(
        public int $id,
        public string $name,
        public string $description,
        public string $status,
        public string $statusLabel,
        public string $badgeClass,
        public string $image,
        public string $createdAt,
        public string $updatedAt,
    ) {}

    public static function fromModel(Service $service): self
    {
        return new self(
            id: (int) $service->id,
            name: (string) $service->name,
            description: (string) $service->description,
            status: (string) $service->status,
            statusLabel: $service->getStatusLabel(),
            badgeClass: $service->getStatusBadgeClass(),
            image: (string) $service->image,
            createdAt: $service->created_at?->toIso8601String() ?? '',
            updatedAt: $service->updated_at?->toIso8601String() ?? '',
        );
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'status' => $this->status,
            'status_label' => $this->statusLabel,
            'badge_class' => $this->badgeClass,
            'image' => $this->image,
            'created_at' => $this->createdAt,
            'updated_at' => $this->updatedAt,
        ];
    }

    public function jsonSerialize(): array
    {
        return $this->toArray();
    }
}
