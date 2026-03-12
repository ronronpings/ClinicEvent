<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Clinic;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class BookingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $bookings = Booking::query()
            ->with(['clinic', 'service', 'doctor'])
            ->when($request->integer('clinic_id'), fn ($query, $clinicId) => $query->where('clinic_id', $clinicId))
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
            ->latest('appointment_at')
            ->paginate(10);

        return response()->json($bookings);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'clinic_id' => ['required', 'exists:clinics,id'],
            'clinic_service_id' => ['nullable', 'exists:clinic_services,id'],
            'doctor_id' => ['nullable', 'exists:doctors,id'],
            'client_name' => ['required', 'string', 'max:255'],
            'client_email' => ['nullable', 'email', 'max:255'],
            'client_phone' => ['nullable', 'string', 'max:30'],
            'appointment_at' => ['required', 'date', 'after:now'],
            'notes' => ['nullable', 'string'],
            'source' => ['nullable', 'string', 'max:50'],
        ]);

        $clinic = Clinic::findOrFail($validated['clinic_id']);

        $booking = $clinic->bookings()->create([
            ...$validated,
            'reference_code' => Str::upper(Str::random(10)),
            'source' => $validated['source'] ?? 'website',
        ]);

        $booking->load(['clinic', 'service', 'doctor']);

        return response()->json($booking, 201);
    }

    public function show(Booking $booking): JsonResponse
    {
        $booking->load(['clinic', 'service', 'doctor', 'conversation.messages']);

        return response()->json($booking);
    }

    public function updateStatus(Request $request, Booking $booking): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['pending', 'confirmed', 'completed', 'cancelled', 'no_show'])],
        ]);

        $booking->status = $validated['status'];
        $booking->confirmed_at = $validated['status'] === 'confirmed' ? now() : $booking->confirmed_at;
        $booking->cancelled_at = $validated['status'] === 'cancelled' ? now() : null;
        $booking->save();

        return response()->json($booking->fresh(['clinic', 'service', 'doctor']));
    }
}
