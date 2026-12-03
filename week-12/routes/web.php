<?php

use App\Http\Controllers\ClinicController;
use App\Http\Controllers\DoctorPageController;
use App\Http\Controllers\ProgramController;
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

Route::get('/programs', [ProgramController::class, 'index'])->name('programs.index');
Route::post('/programs', [ProgramController::class, 'store'])->name('programs.store');

Route::get('/doctors', [DoctorPageController::class, 'index'])->name('web.doctors.index');
Route::get('/doctors/create', [DoctorPageController::class, 'create'])->name('web.doctors.create');
Route::post('/doctors/before-after', [DoctorPageController::class, 'storeBeforeAfter'])->name('web.doctors.before-after.store');
