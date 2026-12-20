<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

class ServiceRequest extends FormRequest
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
            'description' => [$isPost ? 'required' : 'sometimes', 'string'],
            'status' => ['nullable', 'string', 'in:available,limited,unavailable'],
            'image' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama layanan wajib diisi.',
            'description.required' => 'Deskripsi layanan wajib diisi.',
            'status.in' => 'Status layanan hanya boleh: available, limited, atau unavailable.',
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
