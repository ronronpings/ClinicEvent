<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Conversation extends Model
{
    use HasFactory;

    protected $fillable = [
        'clinic_id',
        'booking_id',
        'client_name',
        'client_email',
        'client_phone',
        'status',
        'ai_handover_required',
        'last_message_at',
    ];

    protected function casts(): array
    {
        return [
            'ai_handover_required' => 'boolean',
            'last_message_at' => 'datetime',
        ];
    }

    public function clinic(): BelongsTo
    {
        return $this->belongsTo(Clinic::class);
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class);
    }

    public function aiInquiryLogs(): HasMany
    {
        return $this->hasMany(AiInquiryLog::class);
    }
}
