<?php

namespace App\Http\Controllers;

use App\Models\Program;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class ProgramController extends Controller
{
    /**
     * Pesan validasi upload gambar yang mudah dipahami pengguna.
     */
    public static function imageValidationMessages(): array
    {
        return [
            'nama.max' => 'Nama program maksimal 255 karakter.',
            'deskripsi.max' => 'Deskripsi program maksimal 1000 karakter.',
            'image.required' => 'Gambar program wajib dipilih. Tidak boleh mengirim form tanpa file.',
            'image.image' => 'File yang diunggah harus berupa gambar (JPG, JPEG, PNG, GIF, BMP, SVG, atau WEBP).',
            'image.max' => 'Ukuran file gambar tidak boleh lebih besar dari 2048 KB (2 MB).',
            'image.uploaded' => 'File gagal diunggah. Pastikan ukuran file tidak melebihi 2048 KB (2 MB).',
        ];
    }

    public function index(): View
    {
        $programs = Program::latest()->get();

        return view('programs', compact('programs'));
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => 'nullable|string|max:255',
            'deskripsi' => 'nullable|string|max:1000',
            'image' => 'required|image|max:2048',
        ], self::imageValidationMessages());

        $file = $request->file('image');
        $path = $file->store('programs', 'public');

        $nama = trim((string) ($validated['nama'] ?? ''));
        if ($nama === '') {
            $nama = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME) ?: 'Program Klinik';
        }

        Program::create([
            'nama' => $nama,
            'deskripsi' => $validated['deskripsi'] ?? null,
            'image' => $path,
        ]);

        return redirect()
            ->route('programs.index')
            ->with('success', 'Program baru dan gambar berhasil disimpan ke storage.');
    }

    public function destroy(int $id): RedirectResponse
    {
        $program = Program::findOrFail($id);
        $program->deleteImageFile();
        $program->delete();

        return redirect()
            ->route('programs.index')
            ->with('success', 'Program berhasil dihapus.');
    }
}
