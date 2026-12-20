<?php

namespace App\Http\Controllers\Api;

use App\DTOs\Requests\DoctorRequestDTO;
use App\DTOs\Responses\ApiResponseDTO;
use App\DTOs\Responses\DoctorResponseDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\DoctorRequest;
use App\Models\Doctor;
use Illuminate\Http\JsonResponse;

class DoctorController extends Controller
{
    /**
     * GET /api/doctors - List all doctors via Response DTO
     */
    public function index(): JsonResponse
    {
        $doctors = Doctor::all()->map(
            fn(Doctor $doctor) => DoctorResponseDTO::fromModel($doctor)
        );

        return ApiResponseDTO::success('Daftar dokter berhasil diambil', $doctors);
    }

    /**
     * POST /api/doctors - Create new doctor via Request DTO -> Model -> Response DTO
     */
    public function store(DoctorRequest $request): JsonResponse
    {
        $dto = DoctorRequestDTO::fromRequest($request);
        $doctor = Doctor::create($dto->toArray());
        $responseDTO = DoctorResponseDTO::fromModel($doctor);

        return ApiResponseDTO::success('Dokter baru berhasil ditambahkan', $responseDTO, 201);
    }

    /**
     * GET /api/doctors/{id} - Detail doctor via Response DTO
     */
    public function show(int $id): JsonResponse
    {
        $doctor = Doctor::find($id);
        if (!$doctor) {
            return ApiResponseDTO::error('Dokter dengan ID ' . $id . ' tidak ditemukan', null, 404);
        }

        return ApiResponseDTO::success('Detail dokter berhasil diambil', DoctorResponseDTO::fromModel($doctor));
    }

    /**
     * PUT/PATCH /api/doctors/{id} - Update doctor via Request DTO -> Model -> Response DTO
     */
    public function update(DoctorRequest $request, int $id): JsonResponse
    {
        $doctor = Doctor::find($id);
        if (!$doctor) {
            return ApiResponseDTO::error('Dokter dengan ID ' . $id . ' tidak ditemukan', null, 404);
        }

        $dto = DoctorRequestDTO::fromRequest($request, $doctor->image);
        $doctor->update($dto->toArray());
        $responseDTO = DoctorResponseDTO::fromModel($doctor->fresh());

        return ApiResponseDTO::success('Data dokter berhasil diperbarui', $responseDTO);
    }

    /**
     * DELETE /api/doctors/{id} - Delete doctor
     */
    public function destroy(int $id): JsonResponse
    {
        $doctor = Doctor::find($id);
        if (!$doctor) {
            return ApiResponseDTO::error('Dokter dengan ID ' . $id . ' tidak ditemukan', null, 404);
        }

        $deletedId = $doctor->id;
        $deletedName = $doctor->name;
        $doctor->delete();

        return ApiResponseDTO::success('Dokter ' . $deletedName . ' berhasil dihapus', [
            'deleted_id' => $deletedId,
        ]);
    }
}
