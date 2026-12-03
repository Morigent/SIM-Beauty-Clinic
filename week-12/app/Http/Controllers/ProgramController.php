<?php

namespace App\Http\Controllers;

use App\Models\Program;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class ProgramController extends Controller
{
    /**
     * Tampilkan halaman program beserta daftar gambar dari database.
     */
    public function index(): View
    {
        $programs = Program::latest()->get();

        return view('programs', compact('programs'));
    }

    /**
     * Validasi dan simpan file gambar program ke storage serta path-nya ke database.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'image' => ['required', 'file', 'image', 'max:2048'],
        ], [
            'name.max' => 'Nama program maksimal 255 karakter.',
            'description.max' => 'Deskripsi program maksimal 1000 karakter.',
            'image.required' => 'File gambar wajib dipilih. Tidak boleh mengirim form tanpa file.',
            'image.file' => 'Input yang dikirim harus berupa file yang valid.',
            'image.image' => 'File yang diunggah harus berupa gambar (JPG, JPEG, PNG, GIF, BMP, SVG, atau WEBP).',
            'image.max' => 'Ukuran file gambar melebihi batas maksimal 2048 KB (2 MB).',
            'image.uploaded' => 'File gagal diunggah. Pastikan ukuran file tidak lebih besar dari 2048 KB (2 MB).',
        ]);

        $file = $request->file('image');
        $path = $file->store('programs', 'public');

        $programName = trim((string) ($validated['name'] ?? ''));
        if ($programName === '') {
            $programName = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME) ?: 'Program Klinik';
        }

        Program::create([
            'name' => $programName,
            'description' => $validated['description'] ?? null,
            'image' => $path,
        ]);

        return redirect()
            ->route('programs.index')
            ->with('success', 'Program baru dan gambar berhasil disimpan ke storage.');
    }
}
