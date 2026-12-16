<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

class ProgramRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isCreate = $this->isMethod('post');
        $isPut = $this->isMethod('put');

        return [
            'nama' => [$isCreate ? 'nullable' : ($isPut ? 'required' : 'sometimes'), 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string', 'max:1000'],
            'image' => [$isCreate ? 'required' : 'nullable', 'image', 'max:2048'],
        ];
    }

    public static function imageValidationMessages(): array
    {
        return [
            'nama.required' => 'Nama program wajib diisi saat memperbarui program.',
            'nama.max' => 'Nama program maksimal 255 karakter.',
            'deskripsi.max' => 'Deskripsi program maksimal 1000 karakter.',
            'image.required' => 'Gambar program wajib dipilih. Tidak boleh mengirim form tanpa file.',
            'image.image' => 'File yang diunggah harus berupa gambar (JPG, JPEG, PNG, GIF, BMP, SVG, atau WEBP).',
            'image.max' => 'Ukuran file gambar tidak boleh lebih besar dari 2048 KB (2 MB).',
            'image.uploaded' => 'File gagal diunggah. Pastikan ukuran file tidak melebihi 2048 KB (2 MB).',
        ];
    }

    public function messages(): array
    {
        return self::imageValidationMessages();
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Validasi upload program gagal',
            'code' => 422,
            'errors' => $validator->errors(),
        ], 422));
    }
}
