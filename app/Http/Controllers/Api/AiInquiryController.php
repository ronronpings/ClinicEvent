<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AiInquiryLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class AiInquiryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $logs = AiInquiryLog::query()
            ->with(['clinic', 'conversation'])
            ->when($request->integer('clinic_id'), fn ($query, $clinicId) => $query->where('clinic_id', $clinicId))
            ->latest()
            ->paginate(10);

        return response()->json($logs);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'clinic_id' => ['nullable', 'exists:clinics,id'],
            'conversation_id' => ['nullable', 'exists:conversations,id'],
            'inquiry_text' => ['required', 'string'],
            'intent' => ['nullable', 'string', 'max:255'],
            'response_draft' => ['nullable', 'string'],
            'status' => ['nullable', Rule::in(['queued', 'reviewing', 'approved', 'resolved'])],
            'handled_by' => ['nullable', 'string', 'max:255'],
            'metadata' => ['nullable', 'array'],
        ]);

        $log = AiInquiryLog::create([
            ...$validated,
            'status' => $validated['status'] ?? 'queued',
        ]);

        return response()->json($log, 201);
    }

    public function update(Request $request, AiInquiryLog $aiInquiryLog): JsonResponse
    {
        $validated = $request->validate([
            'intent' => ['nullable', 'string', 'max:255'],
            'response_draft' => ['nullable', 'string'],
            'status' => ['nullable', Rule::in(['queued', 'reviewing', 'approved', 'resolved'])],
            'handled_by' => ['nullable', 'string', 'max:255'],
            'metadata' => ['nullable', 'array'],
        ]);

        $aiInquiryLog->fill($validated);

        if (($validated['status'] ?? null) === 'resolved') {
            $aiInquiryLog->resolved_at = now();
        }

        $aiInquiryLog->save();

        return response()->json($aiInquiryLog);
    }
    public function generateDraft(AiInquiryLog $aiInquiryLog): JsonResponse
{
    $apiKey = config('services.openai.key');
    $model = config('services.openai.model', 'gpt-4.1-mini');
    $timeout = (int) config('services.openai.timeout', 30);

    if (! $apiKey) {
        return response()->json([
            'message' => 'OPENAI_API_KEY is not configured.',
        ], 422);
    }

    $clinicName = $aiInquiryLog->clinic?->name ?? 'the clinic';

    $systemPrompt = "You are a clinic support assistant. "
        ."Write concise, polite draft replies for patient inquiries. "
        ."Do not invent unavailable services. If unsure, say that staff will confirm.";

    $userPrompt = "Clinic: {$clinicName}\n"
        ."Inquiry: {$aiInquiryLog->inquiry_text}\n\n"
        ."Return a practical draft response in plain text.";

    try {
        $response = Http::timeout($timeout)
            ->withToken($apiKey)
            ->post('https://api.openai.com/v1/responses', [
                'model' => $model,
                'input' => [
                    [
                        'role' => 'system',
                        'content' => [
                            ['type' => 'input_text', 'text' => $systemPrompt],
                        ],
                    ],
                    [
                        'role' => 'user',
                        'content' => [
                            ['type' => 'input_text', 'text' => $userPrompt],
                        ],
                    ],
                ],
                'max_output_tokens' => 220,
            ]);

        if (! $response->ok()) {
            return response()->json([
                'message' => 'OpenAI request failed.',
                'details' => $response->json(),
            ], 502);
        }

        $draft = (string) data_get($response->json(), 'output_text', '');

        if ($draft === '') {
            // fallback parser in case output_text is empty
            $chunks = collect(data_get($response->json(), 'output', []))
                ->flatMap(fn ($item) => data_get($item, 'content', []))
                ->filter(fn ($c) => data_get($c, 'type') === 'output_text')
                ->pluck('text')
                ->filter()
                ->values();

            $draft = $chunks->implode("\n");
        }

        if (Str::of($draft)->trim()->isEmpty()) {
            return response()->json([
                'message' => 'No draft text generated.',
            ], 502);
        }

        $aiInquiryLog->response_draft = $draft;
        $aiInquiryLog->status = 'reviewing';
        $aiInquiryLog->save();

        return response()->json([
            'message' => 'AI draft generated.',
            'data' => $aiInquiryLog,
        ]);
    } catch (\Throwable $e) {
        return response()->json([
            'message' => 'AI draft generation failed.',
            'error' => $e->getMessage(),
        ], 500);
    }
}

}
