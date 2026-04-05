<?php

namespace Database\Factories;

use App\Models\Account;
use App\Models\DailyTransferSummary;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<DailyTransferSummary>
 */
class DailyTransferSummaryFactory extends Factory
{
    public function definition(): array
    {
        return [
            'account_id' => Account::factory(),
            'date' => fake()->dateTimeBetween('-30 days', 'now')->format('Y-m-d'),
            'total_amount_sent' => fake()->randomFloat(2, 0, 5000),
            'total_count' => fake()->numberBetween(0, 20),
        ];
    }

    public function forDate(string $date): static
    {
        return $this->state(fn () => ['date' => $date]);
    }

    public function empty(): static
    {
        return $this->state(fn () => [
            'total_amount_sent' => 0.00,
            'total_count' => 0,
        ]);
    }
}
