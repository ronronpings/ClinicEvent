<?php

namespace Database\Seeders;

use App\Models\AiInquiryLog;
use App\Models\Booking;
use App\Models\Clinic;
use App\Models\Conversation;
use App\Models\Doctor;
use Illuminate\Database\Seeder;

class ClinicDemoSeeder extends Seeder
{
    public function run(): void
    {
        $clinic = Clinic::updateOrCreate(
            ['slug' => 'carelink-clinic'],
            [
                'name' => 'CareLink Family Clinic',
                'description' => 'Clinic booking and communication hub for consultations, diagnostics, and follow-up care.',
                'phone' => '+63 917 800 1122',
                'email' => 'hello@carelink.test',
                'address' => '27 Mabini Street, Quezon City',
                'opens_at' => '08:00:00',
                'closes_at' => '18:00:00',
                'booking_interval_minutes' => 30,
                'chat_enabled' => true,
                'ai_inquiry_enabled' => false,
                'settings' => [
                    'timezone' => 'Asia/Manila',
                    'supports_walk_in' => true,
                    'real_time_chat' => true,
                ],
            ]
        );

        $consultation = $clinic->services()->updateOrCreate(
            ['name' => 'General Consultation'],
            [
                'description' => 'Initial checkup for adults and children.',
                'duration_minutes' => 30,
                'price' => 700,
                'is_active' => true,
            ]
        );

        $pediatrics = $clinic->services()->updateOrCreate(
            ['name' => 'Pediatric Visit'],
            [
                'description' => 'Routine checkups and follow-up for children.',
                'duration_minutes' => 45,
                'price' => 950,
                'is_active' => true,
            ]
        );

        $doctorA = Doctor::updateOrCreate(
            ['email' => 'andrea.ramos@carelink.test'],
            [
                'clinic_id' => $clinic->id,
                'name' => 'Dr. Andrea Ramos',
                'specialization' => 'Family Medicine',
                'bio' => 'Handles same-day consultations and preventive care.',
                'phone' => '+63 917 800 2244',
                'is_active' => true,
            ]
        );

        $doctorB = Doctor::updateOrCreate(
            ['email' => 'miguel.santos@carelink.test'],
            [
                'clinic_id' => $clinic->id,
                'name' => 'Dr. Miguel Santos',
                'specialization' => 'Pediatrics',
                'bio' => 'Focused on pediatric wellness and recurring care.',
                'phone' => '+63 917 800 3355',
                'is_active' => true,
            ]
        );

        foreach ([[1, '08:00:00', '12:00:00'], [3, '13:00:00', '17:00:00'], [5, '09:00:00', '15:00:00']] as [$day, $start, $end]) {
            $doctorA->schedules()->updateOrCreate(
                ['day_of_week' => $day, 'start_time' => $start],
                ['end_time' => $end, 'slot_minutes' => 30, 'max_patients' => 12]
            );
        }

        foreach ([[2, '09:00:00', '14:00:00'], [4, '09:00:00', '16:00:00'], [6, '08:00:00', '12:00:00']] as [$day, $start, $end]) {
            $doctorB->schedules()->updateOrCreate(
                ['day_of_week' => $day, 'start_time' => $start],
                ['end_time' => $end, 'slot_minutes' => 45, 'max_patients' => 8]
            );
        }

        $booking = Booking::updateOrCreate(
            ['reference_code' => 'CLINICDEMO1'],
            [
                'clinic_id' => $clinic->id,
                'clinic_service_id' => $consultation->id,
                'doctor_id' => $doctorA->id,
                'client_name' => 'Juan Dela Cruz',
                'client_email' => 'juan@example.com',
                'client_phone' => '+63 917 000 1234',
                'appointment_at' => now()->addDays(1)->setTime(10, 0),
                'status' => 'confirmed',
                'notes' => 'Follow-up for blood pressure monitoring.',
                'source' => 'website',
                'confirmed_at' => now(),
            ]
        );

        $pendingBooking = Booking::updateOrCreate(
            ['reference_code' => 'CLINICDEMO2'],
            [
                'clinic_id' => $clinic->id,
                'clinic_service_id' => $pediatrics->id,
                'doctor_id' => $doctorB->id,
                'client_name' => 'Maria Santos',
                'client_email' => 'maria@example.com',
                'client_phone' => '+63 917 000 5678',
                'appointment_at' => now()->addDays(2)->setTime(14, 30),
                'status' => 'pending',
                'notes' => 'First pediatric consult for vaccination inquiry.',
                'source' => 'website',
            ]
        );

        $conversation = Conversation::updateOrCreate(
            ['clinic_id' => $clinic->id, 'booking_id' => $booking->id],
            [
                'client_name' => $booking->client_name,
                'client_email' => $booking->client_email,
                'client_phone' => $booking->client_phone,
                'status' => 'open',
                'last_message_at' => now(),
            ]
        );

        $messages = [
            ['client', $booking->client_name, 'Hello, confirmed po ba ang booking ko bukas ng 10 AM?'],
            ['staff', 'CareLink Support', 'Yes, confirmed na po. Please arrive 15 minutes early.'],
            ['client', $booking->client_name, 'Pwede po bang magdala ng previous lab results?'],
            ['staff', 'CareLink Support', 'Oo, dalhin n’yo po para ma-review agad ni doc.'],
        ];

        foreach ($messages as $index => [$senderType, $senderName, $message]) {
            $conversation->messages()->updateOrCreate(
                ['conversation_id' => $conversation->id, 'message' => $message],
                [
                    'sender_type' => $senderType,
                    'sender_name' => $senderName,
                    'sent_at' => now()->subMinutes(15 - ($index * 3)),
                ]
            );
        }

        AiInquiryLog::updateOrCreate(
            ['conversation_id' => $conversation->id, 'inquiry_text' => 'May available bang teleconsult this weekend?'],
            [
                'clinic_id' => $clinic->id,
                'intent' => 'schedule_inquiry',
                'response_draft' => 'Draft only: Weekend teleconsult availability still needs manual review.',
                'status' => 'queued',
                'handled_by' => null,
                'metadata' => [
                    'note' => 'Placeholder queue for future AI automation.',
                ],
            ]
        );

        AiInquiryLog::updateOrCreate(
            ['clinic_id' => $clinic->id, 'inquiry_text' => 'Magkano po ang pediatric visit?'],
            [
                'conversation_id' => null,
                'intent' => 'pricing_inquiry',
                'response_draft' => 'Pediatric visit starts at PHP 950, subject to confirmation.',
                'status' => 'reviewing',
                'handled_by' => 'Front Desk',
                'metadata' => [
                    'channel' => 'website_form',
                ],
            ]
        );

        $pendingBooking->refresh();
    }
}
