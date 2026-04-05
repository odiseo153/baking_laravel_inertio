<?php

namespace Database\Seeders;

use App\Enums\KycLevel;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Admin principal
        User::factory()->admin()->fullKyc()->create([
            'name' => 'Admin Sistema',
            'username' => 'admin',
            'email' => 'admin@banking.test',
        ]);

        User::factory(3)->admin()->fullKyc()->create();

        // Usuario regular de prueba
        User::factory(3)->fullKyc()->create();

        // Mezcla de niveles KYC (todos activos)
        foreach (KycLevel::cases() as $kycLevel) {
            User::factory(4)->create([
                'kyc_level' => $kycLevel->value,
                'status' => UserStatus::ACTIVE->value,
                'role' => fake()->randomElement([UserRole::ROLE_USER->value, UserRole::ROLE_AUDITOR->value]),
            ]);
        }
        // Usuarios con distintos estados de cuenta
        User::factory(3)->suspended()->create();
        User::factory(3)->auditor()->create();

        // Aleatorios adicionales con reparto variado de KYC y estado
    }
}
