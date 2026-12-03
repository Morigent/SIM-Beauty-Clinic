<?php

namespace App\Http\Controllers;

use App\Models\Doctor;
use App\Models\DoctorTreatment;
use App\Models\Service;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class DoctorPageController extends Controller
{
    /**
     * Tampilkan halaman daftar dokter beserta galeri hasil Before & After per layanan.
     */
    public function index(): View
    {
        $doctors = Doctor::orderBy('id')->get();
        $treatments = DoctorTreatment::with(['doctor', 'service'])->latest()->get();

        return view('doctors.index', compact('doctors', 'treatments'));
    }

    /**
     * Tampilkan halaman upload foto Before & After penanganan pasien oleh dokter.
     */
    public function create(): View
    {
        $doctors = Doctor::orderBy('name')->get();
        $services = Service::orderBy('name')->get();

        return view('doctors.create', compact('doctors', 'services'));
    }

    /**
     * Simpan foto Before & After penanganan pasien beserta dokter dan layanan spesifik.
     */
    public function storeBeforeAfter(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'doctor_id' => ['required', 'integer', 'exists:doctors,id'],
            'service_id' => ['required', 'integer', 'exists:services,id'],
            'patient_name' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'before_image' => ['required', 'file', 'image', 'max:2048'],
            'after_image' => ['required', 'file', 'image', 'max:2048'],
        ], array_merge(
            [
                'doctor_id.required' => 'Silakan pilih dokter yang menangani pasien.',
                'doctor_id.exists' => 'Dokter yang dipilih tidak ditemukan di database.',
                'service_id.required' => 'Silakan pilih layanan spesifik yang diberikan.',
                'service_id.exists' => 'Layanan yang dipilih tidak ditemukan di database.',
                'patient_name.max' => 'Nama pasien maksimal 255 karakter.',
                'notes.max' => 'Catatan penanganan maksimal 1000 karakter.',
            ],
            $this->imageMessages('before_image', 'Before'),
            $this->imageMessages('after_image', 'After')
        ));

        $beforePath = $request->file('before_image')->store('doctors/before', 'public');
        $afterPath = $request->file('after_image')->store('doctors/after', 'public');

        $patientName = trim((string) ($validated['patient_name'] ?? ''));

        DoctorTreatment::create([
            'doctor_id' => $validated['doctor_id'],
            'service_id' => $validated['service_id'],
            'patient_name' => $patientName !== '' ? $patientName : 'Pasien Klinik',
            'notes' => $validated['notes'] ?? null,
            'before_image' => $beforePath,
            'after_image' => $afterPath,
        ]);

        $redirectUrl = $request->input('redirect_to') === 'home'
            ? route('home') . '#doctors'
            : route('web.doctors.index');

        return redirect($redirectUrl)
            ->with('success', 'Foto Before & After penanganan pasien berhasil diunggah dan ditampilkan.');
    }

    /**
     * Resolve URL publik untuk gambar dokter atau hasil storage.
     */
    public static function resolveImageUrl(?string $image): string
    {
        if (!$image) {
            return '';
        }

        if (str_starts_with($image, 'http://') || str_starts_with($image, 'https://')) {
            return $image;
        }

        $trimmed = ltrim($image, '/');
        if (str_starts_with($trimmed, 'assets/')) {
            return asset($trimmed);
        }

        $storageRelative = ltrim(preg_replace('#^storage/#', '', $trimmed), '/');
        return asset('storage/' . $storageRelative);
    }

    private function imageMessages(string $field, string $label): array
    {
        return [
            "{$field}.required" => "Foto {$label} wajib dipilih sebelum mengirim.",
            "{$field}.file" => "Input foto {$label} harus berupa file yang valid.",
            "{$field}.image" => "Foto {$label} harus berupa file gambar (JPG, JPEG, PNG, GIF, BMP, SVG, atau WEBP).",
            "{$field}.max" => "Ukuran foto {$label} maksimal 2048 KB (2 MB).",
            "{$field}.uploaded" => "Foto {$label} gagal diunggah. Pastikan ukuran file tidak melebihi 2048 KB (2 MB).",
        ];
    }
}
