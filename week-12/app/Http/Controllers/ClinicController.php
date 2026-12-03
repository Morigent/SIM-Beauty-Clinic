<?php

namespace App\Http\Controllers;

use App\DTOs\Responses\DoctorResponseDTO;
use App\DTOs\Responses\ServiceResponseDTO;
use App\DTOs\Responses\SlideResponseDTO;
use App\Models\Doctor;
use App\Models\DoctorTreatment;
use App\Models\Service;
use App\Models\Slide;

class ClinicController extends Controller
{
    /**
     * Display landing page with data completely passed through Response DTOs.
     */
    public function index()
    {
        // Pastikan seluruh data di-mapping ke Response DTO sebelum dikirim ke View
        $slides = Slide::all()->map(fn(Slide $s) => SlideResponseDTO::fromModel($s));
        $doctors = Doctor::all()->map(fn(Doctor $d) => DoctorResponseDTO::fromModel($d));
        $services = Service::all()->map(fn(Service $sv) => ServiceResponseDTO::fromModel($sv));
        $doctorTreatments = DoctorTreatment::with(['doctor', 'service'])->latest()->get();

        return view('index', compact('slides', 'doctors', 'services', 'doctorTreatments'));
    }
}
