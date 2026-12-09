<?php

use App\Http\Controllers\Api\DoctorController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\SlideController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes (Week 10 — RESTful CRUD via Request & Response DTOs)
|--------------------------------------------------------------------------
|
| Semua endpoint CRUD di bawah ini menggunakan Request DTO untuk validasi &
| transformasi input, serta Response DTO untuk output JSON yang type-safe.
|
*/

// CRUD Dokter:
// GET    /api/doctors      -> DoctorController@index (Read All)
// POST   /api/doctors      -> DoctorController@store (Create)
// GET    /api/doctors/{id} -> DoctorController@show (Read One)
// PUT    /api/doctors/{id} -> DoctorController@update (Update)
// DELETE /api/doctors/{id} -> DoctorController@destroy (Delete)
Route::apiResource('doctors', DoctorController::class);

// CRUD Layanan:
// GET    /api/services      -> ServiceController@index (Read All)
// POST   /api/services      -> ServiceController@store (Create)
// GET    /api/services/{id} -> ServiceController@show (Read One)
// PUT    /api/services/{id} -> ServiceController@update (Update)
// DELETE /api/services/{id} -> ServiceController@destroy (Delete)
Route::apiResource('services', ServiceController::class);

// Slide Hero:
Route::get('slides', [SlideController::class, 'index']);
Route::get('slides/{id}', [SlideController::class, 'show']);
