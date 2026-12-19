<?php

namespace App\DTOs\Responses;

use App\Models\Program;
use JsonSerializable;

readonly class ProgramResponseDTO implements JsonSerializable
{
    public function __construct(
        public int $id,
        public string $nama,
        public ?string $deskripsi,
        public ?string $image,
        public ?string $imageUrl,
        public string $createdAt,
        public string $updatedAt,
    ) {}

    public static function fromModel(Program $program): self
    {
        return new self(
            id: $program->id,
            nama: $program->nama,
            deskripsi: $program->deskripsi,
            image: $program->image,
            imageUrl: $program->image_url,
            createdAt: $program->created_at?->toIso8601String() ?? '',
            updatedAt: $program->updated_at?->toIso8601String() ?? '',
        );
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'nama' => $this->nama,
            'deskripsi' => $this->deskripsi,
            'image' => $this->image,
            'image_url' => $this->imageUrl,
            'created_at' => $this->createdAt,
            'updated_at' => $this->updatedAt,
        ];
    }

    public function jsonSerialize(): array
    {
        return $this->toArray();
    }
}
