<?php

use App\DTOs\Responses\ApiResponseDTO;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes (API Klinik Kecantikan untuk React SPA)
|--------------------------------------------------------------------------
*/

Route::get('/', function () {
    return ApiResponseDTO::success('Backend API Klinik Kecantikan siap digunakan.', [
        'frontend_url' => env('FRONTEND_URL', 'http://localhost:3000'),
        'endpoints' => [
            'slides' => '/api/slides',
            'doctors' => '/api/doctors',
            'services' => '/api/services',
            'programs' => '/api/programs',
        ],
    ]);
});
