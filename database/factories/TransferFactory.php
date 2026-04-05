<?php

namespace Database\Factories;

use App\Enums\FeeType;
use App\Enums\TransferStatus;
use App\Enums\TransferType;
use App\Models\Account;
use App\Models\Transfer;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Transfer>
 */
class TransferFactory extends Factory
{
    public function definition(): array
    {
        $type = fake()->randomElement(TransferType::cases());
        $amount = fake()->randomFloat(2, 10, 5000);

        return [
            'reference_code' => 'TRF-'.now()->format('Ymd').'-'.strtoupper(fake()->lexify('????????')),
            'source_account_id' => Account::factory(),
            'destination_account_id' => Account::factory(),
            'amount' => $amount,
            'currency' => 'USD',
            'type' => $type->value,
            'status' => TransferStatus::COMPLETED->value,
            'failure_reason' => null,
            'fee' => $type->calculateFee($amount),
            'fee_type' => $type === TransferType::WIRE ? FeeType::FLAT->value : FeeType::PERCENTAGE->value,
            'description' => fake()->optional()->sentence(),
            'scheduled_at' => null,
            'processed_at' => now(),
            'expires_at' => null,
            'reversed_from_id' => null,
            'idempotency_key' => null,
        ];
    }

    public function pending(): static
    {
        return $this->state(fn () => [
            'status' => TransferStatus::PENDING->value,
            'processed_at' => null,
        ]);
    }

    public function pendingApproval(): static
    {
        return $this->state(fn () => [
            'status' => TransferStatus::PENDING_APPROVAL->value,
            'processed_at' => null,
            'expires_at' => now()->addHours(24),
        ]);
    }

    public function processing(): static
    {
        return $this->state(fn () => [
            'status' => TransferStatus::PROCESSING->value,
            'processed_at' => null,
        ]);
    }

    public function failed(string $reason = 'INSUFFICIENT_FUNDS'): static
    {
        return $this->state(fn () => [
            'status' => TransferStatus::FAILED->value,
            'failure_reason' => $reason,
            'processed_at' => now(),
        ]);
    }

    public function reversed(): static
    {
        return $this->state(fn () => [
            'status' => TransferStatus::REVERSED->value,
            'processed_at' => now(),
        ]);
    }

    public function internal(): static
    {
        return $this->state(fn () => [
            'type' => TransferType::INTERNAL->value,
            'fee' => 0.00,
            'fee_type' => FeeType::FLAT->value,
        ]);
    }

    public function wire(): static
    {
        return $this->state(fn () => [
            'type' => TransferType::WIRE->value,
            'fee_type' => FeeType::FLAT->value,
        ]);
    }

    public function scheduled(): static
    {
        return $this->state(fn () => [
            'status' => TransferStatus::PENDING->value,
            'scheduled_at' => now()->addDays(fake()->numberBetween(1, 7)),
            'processed_at' => null,
        ]);
    }
}
