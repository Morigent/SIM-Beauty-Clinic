<?php

namespace App\Http\Controllers\Api;

use App\DTOs\Responses\ApiResponseDTO;
use App\DTOs\Responses\ProgramResponseDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\ProgramRequest;
use App\Models\Program;
use Illuminate\Http\JsonResponse;

class ProgramController extends Controller
{
    public function index(): JsonResponse
    {
        $programs = Program::latest()
            ->get()
            ->map(fn (Program $program) => ProgramResponseDTO::fromModel($program));

        return ApiResponseDTO::success('Daftar program berhasil diambil', $programs);
    }

    public function store(ProgramRequest $request): JsonResponse
    {
        $file = $request->file('image');
        $path = $file->store('programs', 'public');

        $nama = trim((string) ($request->input('nama') ?? ''));
        if ($nama === '') {
            $nama = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME) ?: 'Program Klinik';
        }

        $program = Program::create([
            'nama' => $nama,
            'deskripsi' => $request->input('deskripsi') ?: null,
            'image' => $path,
        ]);

        return ApiResponseDTO::success(
            'Program dan gambar berhasil diunggah',
            ProgramResponseDTO::fromModel($program),
            201
        );
    }

    public function show(int $id): JsonResponse
    {
        $program = Program::find($id);
        if (!$program) {
            return ApiResponseDTO::error('Program tidak ditemukan', ['id' => "Program dengan ID {$id} tidak ada"], 404);
        }

        return ApiResponseDTO::success('Detail program berhasil diambil', ProgramResponseDTO::fromModel($program));
    }

    public function update(ProgramRequest $request, int $id): JsonResponse
    {
        $program = Program::find($id);
        if (!$program) {
            return ApiResponseDTO::error('Program tidak ditemukan', ['id' => "Program dengan ID {$id} tidak ada"], 404);
        }

        $data = [];
        if ($request->has('nama')) {
            $data['nama'] = trim((string) $request->input('nama'));
        }
        if ($request->exists('deskripsi')) {
            $data['deskripsi'] = $request->input('deskripsi') ?: null;
        }
        if ($request->hasFile('image')) {
            $program->deleteImageFile();
            $data['image'] = $request->file('image')->store('programs', 'public');
        }

        $program->update($data);

        return ApiResponseDTO::success(
            'Program berhasil diperbarui',
            ProgramResponseDTO::fromModel($program->fresh())
        );
    }

    public function destroy(int $id): JsonResponse
    {
        $program = Program::find($id);
        if (!$program) {
            return ApiResponseDTO::error('Program tidak ditemukan', ['id' => "Program dengan ID {$id} tidak ada"], 404);
        }

        $deletedId = $program->id;
        $program->deleteImageFile();
        $program->delete();

        return ApiResponseDTO::success('Program berhasil dihapus', ['deleted_id' => $deletedId]);
    }
}
