<?php

namespace Database\Factories;

use App\Enums\ApprovalDecision;
use App\Models\Transfer;
use App\Models\TransferApproval;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TransferApproval>
 */
class TransferApprovalFactory extends Factory
{
    public function definition(): array
    {
        return [
            'transfer_id' => Transfer::factory()->pendingApproval(),
            'reviewed_by' => User::factory()->admin(),
            'decision' => fake()->randomElement(ApprovalDecision::cases())->value,
            'notes' => fake()->optional()->sentence(),
            'reviewed_at' => now(),
        ];
    }

    public function approved(): static
    {
        return $this->state(fn () => [
            'decision' => ApprovalDecision::APPROVED->value,
            'notes' => 'Transferencia aprobada tras verificación.',
        ]);
    }

    public function rejected(): static
    {
        return $this->state(fn () => [
            'decision' => ApprovalDecision::REJECTED->value,
            'notes' => fake()->sentence(),
        ]);
    }
}
