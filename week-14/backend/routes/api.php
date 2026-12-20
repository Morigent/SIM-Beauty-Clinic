<?php

use App\Http\Controllers\Api\AppointmentController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DoctorController;
use App\Http\Controllers\Api\ProgramController as ApiProgramController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\SlideController;
use Illuminate\Support\Facades\Route;

Route::post('login', [AuthController::class, 'login']);
Route::post('register', [AuthController::class, 'register']);

Route::middleware('auth.token')->group(function () {
    Route::get('me', [AuthController::class, 'me']);
    Route::post('logout', [AuthController::class, 'logout']);

    Route::get('appointments', [AppointmentController::class, 'index']);
    Route::post('appointments', [AppointmentController::class, 'store']);
});

// Public read endpoints
Route::get('doctors', [DoctorController::class, 'index']);
Route::get('doctors/{id}', [DoctorController::class, 'show']);
Route::get('services', [ServiceController::class, 'index']);
Route::get('services/{id}', [ServiceController::class, 'show']);

Route::get('slides', [SlideController::class, 'index']);
Route::get('slides/{id}', [SlideController::class, 'show']);

Route::get('programs', [ApiProgramController::class, 'index']);
Route::get('programs/{id}', [ApiProgramController::class, 'show']);

// Admin-only write endpoints
Route::middleware(['auth.token', 'admin'])->group(function () {
    Route::post('doctors', [DoctorController::class, 'store']);
    Route::put('doctors/{id}', [DoctorController::class, 'update']);
    Route::patch('doctors/{id}', [DoctorController::class, 'update']);
    Route::delete('doctors/{id}', [DoctorController::class, 'destroy']);

    Route::post('services', [ServiceController::class, 'store']);
    Route::put('services/{id}', [ServiceController::class, 'update']);
    Route::patch('services/{id}', [ServiceController::class, 'update']);
    Route::delete('services/{id}', [ServiceController::class, 'destroy']);

    Route::post('programs', [ApiProgramController::class, 'store']);
    Route::put('programs/{id}', [ApiProgramController::class, 'update']);
    Route::patch('programs/{id}', [ApiProgramController::class, 'update']);
    Route::delete('programs/{id}', [ApiProgramController::class, 'destroy']);

    Route::put('appointments/{id}', [AppointmentController::class, 'updateStatus']);
    Route::patch('appointments/{id}', [AppointmentController::class, 'updateStatus']);
    Route::delete('appointments/{id}', [AppointmentController::class, 'destroy']);
});
