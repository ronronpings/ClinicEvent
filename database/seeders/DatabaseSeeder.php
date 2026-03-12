<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Airon Pingad',
            'email' => 'pingadairon@gmail.com',
            'password' => 'password',
        ]);

        $this->call([
            ClinicDemoSeeder::class,
        ]);
    }
}
