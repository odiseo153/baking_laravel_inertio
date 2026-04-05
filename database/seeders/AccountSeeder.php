<?php

namespace Database\Seeders;

use App\Enums\AccountType;
use App\Enums\UserRole;
use App\Models\Account;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class AccountSeeder extends Seeder
{
    public function run(): void
    {
        $users = User::where('role', UserRole::ROLE_USER)->get();
        $currencies = ['USD', 'EUR', 'DOP'];

        foreach ($users as $user) {
            // Cuenta principal: checking activa (siempre existe para transferencias)
            Account::factory()->checking()->create([
                'user_id' => $user->id,
                'account_number' => 'ACC-'.strtoupper(Str::random(10)),
                'name' => fake()->boolean(65) ? fake()->words(2, true).' Account' : null,
                'currency' => fake()->randomElement($currencies),
                'balance' => fake()->randomFloat(2, 500, 25000),
            ]);

            // Segunda cuenta: tipo y estado variados
            if (fake()->boolean(75)) {
                $this->createAccountWithVariedTypeAndStatus($user->id, $currencies);
            }

            // Tercera cuenta (solo a veces): más mezcla de tipos / estado
            if (fake()->boolean(35)) {
                $this->createAccountWithVariedTypeAndStatus($user->id, $currencies);
            }
        }

        $admin = User::where('role', UserRole::ROLE_ADMIN)->first();
        if ($admin) {
            Account::factory()->business()->create([
                'user_id' => $admin->id,
                'account_number' => 'ACC-'.strtoupper(Str::random(10)),
                'name' => 'Admin operating',
                'currency' => 'USD',
                'balance' => 100_000.00,
            ]);

            if (fake()->boolean(80)) {
                Account::factory()->savings()->frozen()->create([
                    'user_id' => $admin->id,
                    'account_number' => 'ACC-'.strtoupper(Str::random(10)),
                    'name' => 'Admin reserve (frozen)',
                    'currency' => 'EUR',
                    'balance' => fake()->randomFloat(2, 1000, 15000),
                ]);
            }
        }

        // Cuentas de demostración con cada estado (para listas / filtros)
        $demoUser = $users->first();
        if ($demoUser) {
            Account::factory()->checking()->frozen()->create([
                'user_id' => $demoUser->id,
                'account_number' => 'ACC-'.strtoupper(Str::random(10)),
                'name' => 'Demo frozen checking',
                'currency' => 'USD',
                'balance' => fake()->randomFloat(2, 200, 5000),
            ]);

            Account::factory()->savings()->closed()->create([
                'user_id' => $demoUser->id,
                'account_number' => 'ACC-'.strtoupper(Str::random(10)),
                'name' => 'Demo closed savings',
                'currency' => 'DOP',
            ]);
        }
    }

    /**
     * @param  array<int, string>  $currencies
     */
    private function createAccountWithVariedTypeAndStatus(string $userId, array $currencies): Account
    {
        $type = fake()->randomElement(AccountType::cases());

        $factory = match ($type) {
            AccountType::CHECKING => Account::factory()->checking(),
            AccountType::SAVINGS => Account::factory()->savings(),
            AccountType::BUSINESS => Account::factory()->business(),
        };

        $statusRoll = fake()->numberBetween(1, 100);
        if ($statusRoll <= 72) {
            if (fake()->boolean(18)) {
                $factory = $factory->withFrozenBalance(fake()->randomFloat(2, 25, 800));
            }
        } elseif ($statusRoll <= 88) {
            $factory = $factory->frozen();
        } else {
            $factory = $factory->closed();
        }

        return $factory->create([
            'user_id' => $userId,
            'account_number' => 'ACC-'.strtoupper(Str::random(10)),
            'name' => fake()->boolean(50) ? fake()->words(2, true).' Account' : null,
            'currency' => fake()->randomElement($currencies),
        ]);
    }
}
