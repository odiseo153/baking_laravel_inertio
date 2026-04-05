<?php

namespace App\Support;

use App\Http\Resources\AccountResource;
use App\Models\Transfer;
use App\Models\User;

class BankingOverview
{
    /**
     * @return array<string, mixed>
     */
    public static function forUser(User $user): array
    {
        $accounts = $user->accounts()
            ->with('user')
            ->orderBy('account_number')
            ->get();

        $accountIds = $accounts->pluck('id');

        $balancesByCurrency = [];
        foreach ($accounts as $account) {
            $currency = $account->currency;
            $balancesByCurrency[$currency] = bcadd(
                $balancesByCurrency[$currency] ?? '0',
                (string) $account->available_balance,
                2
            );
        }

        $transferCount = 0;
        $recentTransfers = collect();

        if ($accountIds->isNotEmpty()) {
            $transferCount = Transfer::query()
                ->where(function ($q) use ($accountIds) {
                    $q->whereIn('source_account_id', $accountIds)
                        ->orWhereIn('destination_account_id', $accountIds);
                })
                ->count();

            $recentTransfers = Transfer::query()
                ->where(function ($q) use ($accountIds) {
                    $q->whereIn('source_account_id', $accountIds)
                        ->orWhereIn('destination_account_id', $accountIds);
                })
                ->with([
                    'sourceAccount:id,account_number,user_id',
                    'sourceAccount.user:id,name',
                    'destinationAccount:id,account_number,user_id',
                    'destinationAccount.user:id,name',
                ])
                ->latest()
                ->limit(10)
                ->get()
                ->map(function (Transfer $transfer) use ($accountIds) {
                    $isOutgoing = $accountIds->contains($transfer->source_account_id);

                    return [
                        'id' => $transfer->id,
                        'reference_code' => $transfer->reference_code,
                        'amount' => (string) $transfer->amount,
                        'currency' => $transfer->currency,
                        'type' => $transfer->type->label(),
                        'status' => $transfer->status->label(),
                        'fee' => (string) $transfer->fee,
                        'direction' => $isOutgoing ? 'sent' : 'received',
                        'counterparty' => $isOutgoing
                            ? (($transfer->destinationAccount->user?->name ?? '—').' · '.$transfer->destinationAccount->account_number)
                            : (($transfer->sourceAccount->user?->name ?? '—').' · '.$transfer->sourceAccount->account_number),
                        'created_at' => $transfer->created_at?->format('Y-m-d H:i'),
                    ];
                });
        }

        return [
            'stats' => [
                'account_count' => $accounts->count(),
                'transfer_count' => $transferCount,
                'balances_by_currency' => $balancesByCurrency,
            ],
            'member' => [
                'kyc_level' => $user->kyc_level->label(),
                'role' => $user->role->label(),
                'status' => $user->status->label(),
            ],
            'accounts' => AccountResource::collection($accounts)->resolve(),
            'recent_transfers' => $recentTransfers,
        ];
    }
}
