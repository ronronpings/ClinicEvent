<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClinicPlatformTest extends TestCase
{
    use RefreshDatabase;

    public function test_homepage_loads_successfully(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('id="app"', false);
    }

    public function test_booking_endpoint_creates_a_booking_record(): void
    {
        $this->seed();

        $response = $this->postJson('/api/bookings', [
            'clinic_id' => 1,
            'clinic_service_id' => 1,
            'doctor_id' => 1,
            'client_name' => 'Pedro Penduko',
            'client_email' => 'pedro@example.com',
            'appointment_at' => now()->addDay()->toISOString(),
            'notes' => 'Needs consultation',
        ]);

        $response->assertCreated();
        $response->assertJsonPath('client_name', 'Pedro Penduko');
        $this->assertDatabaseHas('bookings', [
            'client_name' => 'Pedro Penduko',
        ]);
    }

    public function test_message_endpoint_adds_message_to_existing_conversation(): void
    {
        $this->seed();

        $response = $this->postJson('/api/conversations/1/messages', [
            'sender_type' => 'client',
            'sender_name' => 'Pedro Penduko',
            'message' => 'Available po ba bukas ng hapon?',
        ]);

        $response->assertCreated();
        $this->assertDatabaseHas('messages', [
            'conversation_id' => 1,
            'message' => 'Available po ba bukas ng hapon?',
        ]);
    }
}
