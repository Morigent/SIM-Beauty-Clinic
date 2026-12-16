<?php

namespace App\Http\Controllers\Api;

use App\DTOs\Responses\ApiResponseDTO;
use App\DTOs\Responses\SlideResponseDTO;
use App\Http\Controllers\Controller;
use App\Models\Slide;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SlideController extends Controller
{
    /**
     * GET /api/slides - List all slides via Response DTO
     */
    public function index(): JsonResponse
    {
        $slides = Slide::all()->map(
            fn(Slide $slide) => SlideResponseDTO::fromModel($slide)
        );

        return ApiResponseDTO::success('Daftar slide hero berhasil diambil', $slides);
    }

    /**
     * GET /api/slides/{id} - Detail slide via Response DTO
     */
    public function show(int $id): JsonResponse
    {
        $slide = Slide::find($id);
        if (!$slide) {
            return ApiResponseDTO::error('Slide dengan ID ' . $id . ' tidak ditemukan', null, 404);
        }

        return ApiResponseDTO::success('Detail slide berhasil diambil', SlideResponseDTO::fromModel($slide));
    }
}
