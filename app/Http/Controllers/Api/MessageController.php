<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MessageController extends Controller
{
    public function index(Conversation $conversation): JsonResponse
    {
        return response()->json(
            $conversation->messages()->orderBy('sent_at')->get()
        );
    }
    
    public function store(Request $request, Conversation $conversation): JsonResponse
    {
        $validated = $request->validate([
            'sender_type' => ['required', Rule::in(['client', 'staff', 'system', 'ai'])],
            'sender_name' => ['nullable', 'string', 'max:255'],
            'message' => ['required', 'string'],
            'metadata' => ['nullable', 'array'],
        ]);

        $message = $conversation->messages()->create([
            ...$validated,
            'sent_at' => now(),
        ]);

        $conversation->forceFill([
            'last_message_at' => $message->sent_at,
            'ai_handover_required' => $validated['sender_type'] === 'ai',
        ])->save();

        return response()->json($message, 201);
    }
}
