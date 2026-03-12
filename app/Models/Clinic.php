<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Clinic extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'description',
        'phone',
        'email',
        'address',
        'opens_at',
        'closes_at',
        'booking_interval_minutes',
        'chat_enabled',
        'ai_inquiry_enabled',
        'settings',
    ];

    protected function casts(): array
    {
        return [
            'chat_enabled' => 'boolean',
            'ai_inquiry_enabled' => 'boolean',
            'settings' => 'array',
        ];
    }

    public function services(): HasMany
    {
        return $this->hasMany(ClinicService::class);
    }

    public function doctors(): HasMany
    {
        return $this->hasMany(Doctor::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    public function conversations(): HasMany
    {
        return $this->hasMany(Conversation::class);
    }

    public function aiInquiryLogs(): HasMany
    {
        return $this->hasMany(AiInquiryLog::class);
    }
}
