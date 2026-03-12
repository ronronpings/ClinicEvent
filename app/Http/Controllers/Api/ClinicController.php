<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Clinic;
use Illuminate\Http\JsonResponse;

class ClinicController extends Controller
{
    public function index(): JsonResponse
    {
        $clinics = Clinic::query()
            ->withCount(['services', 'doctors', 'bookings', 'conversations'])
            ->orderBy('name')
            ->get();

        return response()->json($clinics);
    }

    public function show(Clinic $clinic): JsonResponse
    {
        $clinic->load([
            'services' => fn ($query) => $query->where('is_active', true)->orderBy('name'),
            'doctors' => fn ($query) => $query->where('is_active', true)->with('schedules')->orderBy('name'),
        ]);

        return response()->json($clinic);
    }
}
