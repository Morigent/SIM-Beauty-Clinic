<?php

use App\Http\Controllers\Api\DoctorController;
use App\Http\Controllers\Api\ProgramController as ApiProgramController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\SlideController;
use Illuminate\Support\Facades\Route;


Route::apiResource('doctors', DoctorController::class);
Route::apiResource('services', ServiceController::class);

Route::get('slides', [SlideController::class, 'index']);
Route::get('slides/{id}', [SlideController::class, 'show']);

Route::get('programs', [ApiProgramController::class, 'index']);
Route::post('programs', [ApiProgramController::class, 'store']);
Route::get('programs/{id}', [ApiProgramController::class, 'show']);
Route::match(['put', 'patch'], 'programs/{id}', [ApiProgramController::class, 'update']);
Route::delete('programs/{id}', [ApiProgramController::class, 'destroy']);
