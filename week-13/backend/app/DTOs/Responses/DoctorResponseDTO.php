<?php

namespace App\DTOs\Responses;

use App\Models\Doctor;
use JsonSerializable;

readonly class DoctorResponseDTO implements JsonSerializable
{
    public function __construct(
        public int $id,
        public string $name,
        public string $specialty,
        public string $patients,
        public string $status,
        public string $statusLabel,
        public string $badgeClass,
        public string $image,
        public string $createdAt,
        public string $updatedAt,
    ) {}

    public static function fromModel(Doctor $doctor): self
    {
        return new self(
            id: (int) $doctor->id,
            name: (string) $doctor->name,
            specialty: (string) $doctor->specialty,
            patients: (string) $doctor->patients,
            status: (string) $doctor->status,
            statusLabel: $doctor->getStatusLabel(),
            badgeClass: $doctor->getStatusBadgeClass(),
            image: (string) $doctor->image,
            createdAt: $doctor->created_at?->toIso8601String() ?? '',
            updatedAt: $doctor->updated_at?->toIso8601String() ?? '',
        );
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'specialty' => $this->specialty,
            'patients' => $this->patients,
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
