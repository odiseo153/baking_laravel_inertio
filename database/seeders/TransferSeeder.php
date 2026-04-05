<?php

namespace Database\Seeders;

use App\Enums\AccountStatus;
use App\Enums\TransferStatus;
use App\Enums\TransferType;
use App\Models\Account;
use App\Models\Transfer;
use Illuminate\Database\Seeder;

class TransferSeeder extends Seeder
{
    public function run(): void
    {
        $accounts = Account::where('status', AccountStatus::ACTIVE)->get();

        if ($accounts->count() < 2) {
            return;
        }

        $pair = function () use ($accounts): array {
            return $accounts->random(2)->values()->all();
        };

        // Completadas — internas
        for ($i = 0; $i < 12; $i++) {
            [$source, $destination] = $pair();

            Transfer::factory()->internal()->create([
                'source_account_id' => $source->id,
                'destination_account_id' => $destination->id,
                'currency' => $source->currency,
            ]);
        }

        // Completadas — externas
        for ($i = 0; $i < 8; $i++) {
            [$source, $destination] = $pair();

            Transfer::factory()->create([
                'type' => TransferType::EXTERNAL->value,
                'source_account_id' => $source->id,
                'destination_account_id' => $destination->id,
                'currency' => $source->currency,
                'status' => TransferStatus::COMPLETED->value,
            ]);
        }

        // Completadas — wire
        for ($i = 0; $i < 7; $i++) {
            [$source, $destination] = $pair();

            Transfer::factory()->wire()->create([
                'source_account_id' => $source->id,
                'destination_account_id' => $destination->id,
                'currency' => $source->currency,
                'status' => TransferStatus::COMPLETED->value,
            ]);
        }

        // Pendientes de aprobación
        for ($i = 0; $i < 6; $i++) {
            [$source, $destination] = $pair();

            Transfer::factory()->pendingApproval()->create([
                'type' => fake()->randomElement([
                    TransferType::EXTERNAL->value,
                    TransferType::WIRE->value,
                ]),
                'source_account_id' => $source->id,
                'destination_account_id' => $destination->id,
                'currency' => $source->currency,
                'amount' => fake()->randomFloat(2, 3000, 12000),
            ]);
        }

        // En proceso
        for ($i = 0; $i < 5; $i++) {
            [$source, $destination] = $pair();

            $variant = fake()->randomElement(['internal', 'external', 'wire']);
            $base = Transfer::factory()->processing();

            $transfer = match ($variant) {
                'internal' => $base->internal(),
                'external' => $base->state(fn () => [
                    'type' => TransferType::EXTERNAL->value,
                ]),
                'wire' => $base->wire(),
            };

            $transfer->create([
                'source_account_id' => $source->id,
                'destination_account_id' => $destination->id,
                'currency' => $source->currency,
            ]);
        }

        // Pendientes simples (sin fecha programada)
        for ($i = 0; $i < 5; $i++) {
            [$source, $destination] = $pair();

            Transfer::factory()->pending()->internal()->create([
                'source_account_id' => $source->id,
                'destination_account_id' => $destination->id,
                'currency' => $source->currency,
            ]);
        }

        // Programadas
        for ($i = 0; $i < 4; $i++) {
            [$source, $destination] = $pair();

            Transfer::factory()->scheduled()->create([
                'type' => fake()->randomElement([
                    TransferType::INTERNAL->value,
                    TransferType::EXTERNAL->value,
                ]),
                'source_account_id' => $source->id,
                'destination_account_id' => $destination->id,
                'currency' => $source->currency,
            ]);
        }

        // Fallidas (motivos variados)
        foreach (['INSUFFICIENT_FUNDS', 'LIMIT_EXCEEDED', 'ACCOUNT_FROZEN'] as $reason) {
            [$source, $destination] = $pair();

            Transfer::factory()->failed($reason)->create([
                'type' => fake()->randomElement(TransferType::cases())->value,
                'source_account_id' => $source->id,
                'destination_account_id' => $destination->id,
                'currency' => $source->currency,
            ]);
        }

        // Reversadas
        for ($i = 0; $i < 4; $i++) {
            [$source, $destination] = $pair();

            Transfer::factory()->reversed()->internal()->create([
                'source_account_id' => $source->id,
                'destination_account_id' => $destination->id,
                'currency' => $source->currency,
            ]);
        }
    }
}
