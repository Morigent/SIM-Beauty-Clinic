<?php

namespace App\DTOs\Responses;

use App\Models\Slide;
use JsonSerializable;

readonly class SlideResponseDTO implements JsonSerializable
{
    public function __construct(
        public int $id,
        public string $eyebrow,
        public string $title,
        public string $description,
        public string $image,
        public ?string $imageAlt,
        public ?string $badge,
        public string $action,
        public string $target,
        public string $createdAt,
        public string $updatedAt,
    ) {}

    public static function fromModel(Slide $slide): self
    {
        return new self(
            id: (int) $slide->id,
            eyebrow: (string) $slide->eyebrow,
            title: (string) $slide->title,
            description: (string) $slide->description,
            image: (string) $slide->image,
            imageAlt: $slide->image_alt,
            badge: $slide->badge,
            action: (string) $slide->action,
            target: (string) $slide->target,
            createdAt: $slide->created_at?->toIso8601String() ?? '',
            updatedAt: $slide->updated_at?->toIso8601String() ?? '',
        );
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'eyebrow' => $this->eyebrow,
            'title' => $this->title,
            'description' => $this->description,
            'image' => $this->image,
            'image_alt' => $this->imageAlt,
            'badge' => $this->badge,
            'action' => $this->action,
            'target' => $this->target,
            'created_at' => $this->createdAt,
            'updated_at' => $this->updatedAt,
        ];
    }

    public function jsonSerialize(): array
    {
        return $this->toArray();
    }
}
