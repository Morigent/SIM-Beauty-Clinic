<?php

namespace App\DTOs\Requests;

use Illuminate\Http\Request;

readonly class DoctorRequestDTO
{
    public function __construct(
        public string $name,
        public string $specialty,
        public string $patients,
        public string $status,
        public string $image,
    ) {}

    public static function fromRequest(Request $request, ?string $defaultImage = null): self
    {
        return new self(
            name: (string) $request->input('name'),
            specialty: (string) $request->input('specialty'),
            patients: (string) ($request->input('patients') ?? '1.0k+ Pasien'),
            status: (string) ($request->input('status') ?? 'available'),
            image: (string) ($request->input('image') ?? ($defaultImage ?? '/assets/images/doctor.jpg')),
        );
    }

    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'specialty' => $this->specialty,
            'patients' => $this->patients,
            'status' => $this->status,
            'image' => $this->image,
        ];
    }
}
