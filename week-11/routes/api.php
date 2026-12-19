<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DoctorController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\SlideController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes (Week 10 — RESTful CRUD & JWT Authentication via DTOs)
|--------------------------------------------------------------------------
*/

// ==========================================
// 1. AUTHENTICATION ENDPOINTS (JWT & DATABASE)
// ==========================================
Route::prefix('auth')->group(function () {
    // Endpoint Login (Public) -> Memverifikasi DB & Mereturn Token JWT
    Route::post('/login', [AuthController::class, 'login'])->name('api.auth.login');

    // Endpoint Testing & Protected Routes (Wajib Header: Authorization: Bearer <token>)
    Route::middleware('auth.jwt')->group(function () {
        // ENDPOINT TESTING AUTENTIKASI: Mengambil user profile dari DB via JWT Token
        Route::get('/me', [AuthController::class, 'me'])->name('api.auth.me');
        Route::post('/logout', [AuthController::class, 'logout'])->name('api.auth.logout');
    });
});

// ==========================================
// 2. RESOURCE CRUD ENDPOINTS (DOCTORS & SERVICES)
// ==========================================
// CRUD Dokter:
// GET    /api/doctors      -> DoctorController@index (Read All via DoctorResponseDTO)
// POST   /api/doctors      -> DoctorController@store (Create via DoctorRequestDTO)
// GET    /api/doctors/{id} -> DoctorController@show (Read One via DoctorResponseDTO)
// PUT    /api/doctors/{id} -> DoctorController@update (Update via DoctorRequestDTO)
// DELETE /api/doctors/{id} -> DoctorController@destroy (Delete)
Route::apiResource('doctors', DoctorController::class);

// CRUD Layanan:
// GET    /api/services      -> ServiceController@index
// POST   /api/services      -> ServiceController@store
// GET    /api/services/{id} -> ServiceController@show
// PUT    /api/services/{id} -> ServiceController@update
// DELETE /api/services/{id} -> ServiceController@destroy
Route::apiResource('services', ServiceController::class);

// Slides:
Route::get('slides', [SlideController::class, 'index']);
Route::get('slides/{id}', [SlideController::class, 'show']);
