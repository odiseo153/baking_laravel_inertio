<?php

namespace Database\Factories;

use App\Enums\TransactionType;
use App\Models\Account;
use App\Models\TransactionHistory;
use App\Models\Transfer;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TransactionHistory>
 */
class TransactionHistoryFactory extends Factory
{
    public function definition(): array
    {
        $balanceBefore = fake()->randomFloat(2, 0, 50000);
        $amount = fake()->randomFloat(2, 1, 5000);
        $type = fake()->randomElement(TransactionType::cases());

        $balanceAfter = match ($type) {
            TransactionType::CREDIT, TransactionType::REVERSAL => $balanceBefore + $amount,
            TransactionType::DEBIT,  TransactionType::FEE => max(0, $balanceBefore - $amount),
        };

        return [
            'account_id' => Account::factory(),
            'transfer_id' => Transfer::factory(),
            'type' => $type->value,
            'amount' => $amount,
            'balance_before' => $balanceBefore,
            'balance_after' => $balanceAfter,
            'description' => fake()->sentence(),
            'performed_by' => User::factory(),
        ];
    }

    public function debit(): static
    {
        return $this->state(function (array $attributes) {
            return [
                'type' => TransactionType::DEBIT->value,
                'balance_after' => max(0, $attributes['balance_before'] - $attributes['amount']),
            ];
        });
    }

    public function credit(): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => TransactionType::CREDIT->value,
            'balance_after' => $attributes['balance_before'] + $attributes['amount'],
        ]);
    }

    public function fee(): static
    {
        return $this->state(function (array $attributes) {
            return [
                'type' => TransactionType::FEE->value,
                'balance_after' => max(0, $attributes['balance_before'] - $attributes['amount']),
            ];
        });
    }

    public function reversal(): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => TransactionType::REVERSAL->value,
            'balance_after' => $attributes['balance_before'] + $attributes['amount'],
        ]);
    }
}
