<?php

use App\Http\Controllers\ClinicController;
use App\Http\Controllers\ProgramController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes (Week 12 — Landing Page, Upload Gambar Program & Storage Link)
|--------------------------------------------------------------------------
*/

Route::get('/', [ClinicController::class, 'index'])->name('home');
Route::get('/clinic', [ClinicController::class, 'index'])->name('clinic.index');

Route::get('/programs', [ProgramController::class, 'index'])->name('programs.index');
Route::post('/programs', [ProgramController::class, 'store'])->name('programs.store');
Route::delete('/programs/{id}', [ProgramController::class, 'destroy'])->name('programs.destroy');
