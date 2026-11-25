<?php

use App\Http\Controllers\ClinicController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes (Week 10 — Landing Page & API Dashboard)
|--------------------------------------------------------------------------
|
| Halaman utama yang menampilkan website klinik dengan seluruh data
| di-mapping melalui Response DTO, dilengkapi panel interaktif tester REST API.
|
*/

Route::get('/', [ClinicController::class, 'index'])->name('home');
Route::get('/clinic', [ClinicController::class, 'index'])->name('clinic.index');
