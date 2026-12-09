<?php

namespace App\Http\Requests;

use App\Http\Controllers\ProgramController;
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
        return [
            'nama' => ['nullable', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string', 'max:1000'],
            'image' => ['required', 'image', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return ProgramController::imageValidationMessages();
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
