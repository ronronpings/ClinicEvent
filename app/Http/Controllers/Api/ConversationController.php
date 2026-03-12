<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ConversationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $conversations = Conversation::query()
            ->with(['clinic', 'booking', 'messages' => fn ($query) => $query->latest('sent_at')->limit(20)])
            ->when($request->integer('clinic_id'), fn ($query, $clinicId) => $query->where('clinic_id', $clinicId))
            ->latest('last_message_at')
            ->paginate(10);

        return response()->json($conversations);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'clinic_id' => ['required', 'exists:clinics,id'],
            'booking_id' => ['nullable', 'exists:bookings,id'],
            'client_name' => ['required', 'string', 'max:255'],
            'client_email' => ['nullable', 'email', 'max:255'],
            'client_phone' => ['nullable', 'string', 'max:30'],
            'initial_message' => ['nullable', 'string'],
        ]);

        $conversation = Conversation::create([
            'clinic_id' => $validated['clinic_id'],
            'booking_id' => $validated['booking_id'] ?? null,
            'client_name' => $validated['client_name'],
            'client_email' => $validated['client_email'] ?? null,
            'client_phone' => $validated['client_phone'] ?? null,
            'last_message_at' => isset($validated['initial_message']) ? now() : null,
        ]);

        if (! empty($validated['initial_message'])) {
            $conversation->messages()->create([
                'sender_type' => 'client',
                'sender_name' => $validated['client_name'],
                'message' => $validated['initial_message'],
                'sent_at' => now(),
            ]);
        }

        return response()->json($conversation->load('messages'), 201);
    }

    public function show(Conversation $conversation): JsonResponse
    {
        $conversation->load([
            'clinic',
            'booking',
            'messages' => fn ($query) => $query->orderBy('sent_at'),
            'aiInquiryLogs',
        ]);

        return response()->json($conversation);
    }
}
