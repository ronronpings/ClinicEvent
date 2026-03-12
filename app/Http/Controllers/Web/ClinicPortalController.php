<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Clinic;
use Illuminate\Support\Facades\Schema;
use Illuminate\View\View;

class ClinicPortalController extends Controller
{
    public function __invoke(): View
    {
        if (! Schema::hasTable('clinics')) {
            return view('welcome', [
                'clinic' => null,
            ]);
        }

        $clinic = Clinic::query()
            ->with([
                'services' => fn ($query) => $query->where('is_active', true)->orderBy('name'),
                'doctors' => fn ($query) => $query->where('is_active', true)->with('schedules')->orderBy('name'),
                'bookings' => fn ($query) => $query->latest('appointment_at')->limit(5),
                'conversations.messages' => fn ($query) => $query->latest('sent_at')->limit(5),
                'aiInquiryLogs' => fn ($query) => $query->latest()->limit(5),
            ])
            ->first();

        return view('welcome', [
            'clinic' => $clinic,
        ]);
    }
}
