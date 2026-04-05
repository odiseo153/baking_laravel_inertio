<?php

namespace Database\Factories;

use App\Enums\AccountStatus;
use App\Enums\AccountType;
use App\Models\Account;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Account>
 */
class AccountFactory extends Factory
{
    public function definition(): array
    {
        $type = fake()->randomElement(AccountType::cases());

        return [
            'account_number' => 'ACC-'.strtoupper(Str::random(10)),
            'user_id' => User::factory(),
            'type' => $type->value,
            'balance' => fake()->randomFloat(2, 100, 50000),
            'frozen_balance' => 0.00,
            'status' => AccountStatus::ACTIVE->value,
            'daily_transfer_limit' => $type->dailyLimit(),
            'monthly_transfer_limit' => $type->monthlyLimit(),
            'currency' => fake()->randomElement(['USD', 'EUR', 'DOP']),
            'version' => 0,
        ];
    }

    public function checking(): static
    {
        return $this->state(fn () => [
            'type' => AccountType::CHECKING->value,
            'daily_transfer_limit' => AccountType::CHECKING->dailyLimit(),
            'monthly_transfer_limit' => AccountType::CHECKING->monthlyLimit(),
        ]);
    }

    public function savings(): static
    {
        return $this->state(fn () => [
            'type' => AccountType::SAVINGS->value,
            'daily_transfer_limit' => AccountType::SAVINGS->dailyLimit(),
            'monthly_transfer_limit' => AccountType::SAVINGS->monthlyLimit(),
        ]);
    }

    public function business(): static
    {
        return $this->state(fn () => [
            'type' => AccountType::BUSINESS->value,
            'daily_transfer_limit' => AccountType::BUSINESS->dailyLimit(),
            'monthly_transfer_limit' => AccountType::BUSINESS->monthlyLimit(),
        ]);
    }

    public function frozen(): static
    {
        return $this->state(fn () => ['status' => AccountStatus::FROZEN->value]);
    }

    public function closed(): static
    {
        return $this->state(fn () => [
            'status' => AccountStatus::CLOSED->value,
            'balance' => 0.00,
        ]);
    }

    public function withFrozenBalance(float $amount): static
    {
        return $this->state(fn () => ['frozen_balance' => $amount]);
    }
}
