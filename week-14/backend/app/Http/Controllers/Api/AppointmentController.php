<?php

namespace App\Http\Controllers\Api;

use App\DTOs\Responses\ApiResponseDTO;
use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Service;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class AppointmentController extends Controller
{
    private const TIME_SLOTS = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];

    public function index(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->attributes->get('auth_user');

        $query = Appointment::query()
            ->with(['user', 'doctor', 'service'])
            ->orderBy('appointment_date')
            ->orderBy('time_slot');

        if ($user->role !== 'admin') {
            $query->where('user_id', $user->id);
        }

        $appointments = $query->get()->map(fn (Appointment $item) => $this->appointmentPayload($item));

        return ApiResponseDTO::success('Daftar janji temu berhasil diambil.', $appointments);
    }

    public function store(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->attributes->get('auth_user');

        $validator = Validator::make($request->all(), [
            'doctor_id' => ['required', 'integer', 'exists:doctors,id'],
            'service_id' => ['required', 'integer', 'exists:services,id'],
            'appointment_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'time_slot' => ['required', Rule::in(self::TIME_SLOTS)],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi janji temu gagal.',
                'code' => 422,
                'data' => null,
                'errors' => $validator->errors(),
            ], 422);
        }

        $doctor = Doctor::find((int) $request->input('doctor_id'));
        $service = Service::find((int) $request->input('service_id'));

        if ($doctor && $doctor->status !== 'available') {
            return response()->json([
                'success' => false,
                'message' => 'Dokter yang dipilih sedang tidak tersedia.',
                'code' => 422,
                'data' => null,
                'errors' => ['doctor_id' => ['Dokter yang dipilih sedang tidak tersedia.']],
            ], 422);
        }

        if ($service && $service->status === 'unavailable') {
            return response()->json([
                'success' => false,
                'message' => 'Layanan yang dipilih sedang tidak tersedia.',
                'code' => 422,
                'data' => null,
                'errors' => ['service_id' => ['Layanan yang dipilih sedang tidak tersedia.']],
            ], 422);
        }

        $duplicate = Appointment::where('user_id', $user->id)
            ->where('appointment_date', $request->input('appointment_date'))
            ->where('time_slot', $request->input('time_slot'))
            ->whereIn('status', ['pending', 'confirmed'])
            ->exists();

        if ($duplicate) {
            return response()->json([
                'success' => false,
                'message' => 'Anda sudah memiliki janji temu pada tanggal dan jam tersebut.',
                'code' => 422,
                'data' => null,
                'errors' => ['time_slot' => ['Anda sudah memiliki janji temu pada tanggal dan jam tersebut.']],
            ], 422);
        }

        $appointment = Appointment::create([
            'user_id' => $user->id,
            'doctor_id' => (int) $request->input('doctor_id'),
            'service_id' => (int) $request->input('service_id'),
            'appointment_date' => (string) $request->input('appointment_date'),
            'time_slot' => (string) $request->input('time_slot'),
            'notes' => $request->input('notes') !== null ? trim((string) $request->input('notes')) : null,
            'status' => 'pending',
        ]);

        $appointment->load(['user', 'doctor', 'service']);

        return ApiResponseDTO::success(
            'Janji temu berhasil dibuat.',
            $this->appointmentPayload($appointment),
            201
        );
    }

    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $appointment = Appointment::find($id);
        if (!$appointment) {
            return ApiResponseDTO::error('Janji temu tidak ditemukan.', null, 404);
        }

        $validator = Validator::make($request->all(), [
            'status' => ['required', Rule::in(['pending', 'confirmed', 'cancelled'])],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Status janji temu tidak valid.',
                'code' => 422,
                'data' => null,
                'errors' => $validator->errors(),
            ], 422);
        }

        $appointment->update(['status' => (string) $request->input('status')]);
        $appointment->load(['user', 'doctor', 'service']);

        return ApiResponseDTO::success(
            'Status janji temu berhasil diperbarui.',
            $this->appointmentPayload($appointment)
        );
    }

    public function destroy(int $id): JsonResponse
    {
        $appointment = Appointment::find($id);
        if (!$appointment) {
            return ApiResponseDTO::error('Janji temu tidak ditemukan.', null, 404);
        }

        $appointment->delete();

        return ApiResponseDTO::success('Janji temu berhasil dihapus.', ['deleted_id' => $id]);
    }

    private function appointmentPayload(Appointment $appointment): array
    {
        $statusLabels = [
            'pending' => 'Menunggu konfirmasi',
            'confirmed' => 'Terkonfirmasi',
            'cancelled' => 'Dibatalkan',
        ];

        return [
            'id' => (int) $appointment->id,
            'user_id' => (int) $appointment->user_id,
            'user_name' => $appointment->user?->name,
            'user_email' => $appointment->user?->email,
            'doctor_id' => $appointment->doctor_id !== null ? (int) $appointment->doctor_id : null,
            'doctor_name' => $appointment->doctor?->name,
            'service_id' => $appointment->service_id !== null ? (int) $appointment->service_id : null,
            'service_name' => $appointment->service?->name,
            'appointment_date' => (string) $appointment->appointment_date,
            'time_slot' => (string) $appointment->time_slot,
            'notes' => $appointment->notes,
            'status' => (string) $appointment->status,
            'status_label' => $statusLabels[$appointment->status] ?? ucfirst($appointment->status),
            'created_at' => $appointment->created_at?->toIso8601String() ?? '',
        ];
    }
}
