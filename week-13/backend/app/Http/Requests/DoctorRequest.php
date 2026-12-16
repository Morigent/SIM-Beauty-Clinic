<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

class DoctorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isPost = $this->isMethod('post');

        return [
            'name' => [$isPost ? 'required' : 'sometimes', 'string', 'max:255'],
            'specialty' => [$isPost ? 'required' : 'sometimes', 'string', 'max:255'],
            'patients' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'string', 'in:available,unavailable'],
            'image' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama dokter wajib diisi.',
            'specialty.required' => 'Spesialisasi dokter wajib diisi.',
            'status.in' => 'Status dokter hanya boleh: available atau unavailable.',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => 'Validasi gagal',
            'code' => 422,
            'errors' => $validator->errors(),
        ], 422));
    }
}
