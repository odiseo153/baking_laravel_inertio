<?php

namespace Database\Factories;

use App\Enums\KycLevel;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected static ?string $password;

    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'username' => fake()->unique()->userName(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'role' => UserRole::ROLE_USER->value,
            'status' => UserStatus::ACTIVE->value,
            'kyc_level' => KycLevel::BASIC->value,
            'remember_token' => Str::random(10),
            'two_factor_secret' => null,
            'two_factor_recovery_codes' => null,
            'two_factor_confirmed_at' => null,
        ];
    }

    public function unverified(): static
    {
        return $this->state(fn () => ['email_verified_at' => null]);
    }

    public function admin(): static
    {
        return $this->state(fn () => ['role' => UserRole::ROLE_ADMIN->value]);
    }

    public function auditor(): static
    {
        return $this->state(fn () => ['role' => UserRole::ROLE_AUDITOR->value]);
    }

    public function suspended(): static
    {
        return $this->state(fn () => ['status' => UserStatus::SUSPENDED->value]);
    }

    public function verifiedKyc(): static
    {
        return $this->state(fn () => ['kyc_level' => KycLevel::VERIFIED->value]);
    }

    public function fullKyc(): static
    {
        return $this->state(fn () => ['kyc_level' => KycLevel::FULL->value]);
    }

    public function withTwoFactor(): static
    {
        return $this->state(fn () => [
            'two_factor_secret' => encrypt('secret'),
            'two_factor_recovery_codes' => encrypt(json_encode(['recovery-code-1'])),
            'two_factor_confirmed_at' => now(),
        ]);
    }
}
