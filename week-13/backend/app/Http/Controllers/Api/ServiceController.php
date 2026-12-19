<?php

namespace App\Http\Controllers\Api;

use App\DTOs\Requests\ServiceRequestDTO;
use App\DTOs\Responses\ApiResponseDTO;
use App\DTOs\Responses\ServiceResponseDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\ServiceRequest;
use App\Models\Service;
use Illuminate\Http\JsonResponse;

class ServiceController extends Controller
{
    /**
     * GET /api/services - List all services via Response DTO
     */
    public function index(): JsonResponse
    {
        $services = Service::all()->map(
            fn(Service $service) => ServiceResponseDTO::fromModel($service)
        );

        return ApiResponseDTO::success('Daftar layanan berhasil diambil', $services);
    }

    /**
     * POST /api/services - Create new service via Request DTO -> Model -> Response DTO
     */
    public function store(ServiceRequest $request): JsonResponse
    {
        $dto = ServiceRequestDTO::fromRequest($request);
        $service = Service::create($dto->toArray());
        $responseDTO = ServiceResponseDTO::fromModel($service);

        return ApiResponseDTO::success('Layanan baru berhasil ditambahkan', $responseDTO, 201);
    }

    /**
     * GET /api/services/{id} - Detail service via Response DTO
     */
    public function show(int $id): JsonResponse
    {
        $service = Service::find($id);
        if (!$service) {
            return ApiResponseDTO::error('Layanan dengan ID ' . $id . ' tidak ditemukan', null, 404);
        }

        return ApiResponseDTO::success('Detail layanan berhasil diambil', ServiceResponseDTO::fromModel($service));
    }

    /**
     * PUT/PATCH /api/services/{id} - Update service via Request DTO -> Model -> Response DTO
     */
    public function update(ServiceRequest $request, int $id): JsonResponse
    {
        $service = Service::find($id);
        if (!$service) {
            return ApiResponseDTO::error('Layanan dengan ID ' . $id . ' tidak ditemukan', null, 404);
        }

        $dto = ServiceRequestDTO::fromRequest($request, $service->image);
        $service->update($dto->toArray());
        $responseDTO = ServiceResponseDTO::fromModel($service->fresh());

        return ApiResponseDTO::success('Data layanan berhasil diperbarui', $responseDTO);
    }

    /**
     * DELETE /api/services/{id} - Delete service
     */
    public function destroy(int $id): JsonResponse
    {
        $service = Service::find($id);
        if (!$service) {
            return ApiResponseDTO::error('Layanan dengan ID ' . $id . ' tidak ditemukan', null, 404);
        }

        $deletedId = $service->id;
        $deletedName = $service->name;
        $service->delete();

        return ApiResponseDTO::success('Layanan ' . $deletedName . ' berhasil dihapus', [
            'deleted_id' => $deletedId,
        ]);
    }
}
