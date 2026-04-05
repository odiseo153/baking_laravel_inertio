<?php

namespace App\Models;

use App\Enums\AccountStatus;
use App\Enums\AccountType;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * Modelo Account: representa una cuenta bancaria perteneciente a un usuario.
 *
 * @property string $id UUID único de la cuenta
 * @property string $account_number Número de cuenta generado automáticamente (formato: ACC-XXXXXXXXXX)
 * @property string $user_id UUID del usuario propietario
 * @property AccountType $type Tipo de cuenta
 * @property string $balance Saldo actual (decimal, nunca negativo)
 * @property string $frozen_balance Monto reservado por transferencias pendientes
 * @property AccountStatus $status Estado de la cuenta
 * @property string $daily_transfer_limit Límite diario según tipo de cuenta
 * @property string $monthly_transfer_limit Límite mensual según tipo de cuenta
 * @property string $currency Moneda en formato ISO 4217 (USD, EUR, DOP...)
 * @property int $version Versión para Optimistic Locking
 * @property Carbon $created_at Fecha de creación
 * @property Carbon $updated_at Fecha de última actualización
 * @property ?Carbon $deleted_at Fecha de eliminación suave
 * @property-read string $available_balance Saldo disponible calculado: balance - frozen_balance
 * @property-read User $user Usuario propietario de la cuenta
 * @property-read Collection<Transfer> $sentTransfers Transferencias enviadas desde esta cuenta
 * @property-read Collection<Transfer> $receivedTransfers Transferencias recibidas en esta cuenta
 * @property-read Collection<TransactionHistory> $transactionHistories Historial de movimientos de la cuenta
 * @property-read Collection<DailyTransferSummary> $dailyTransferSummaries Resúmenes diarios de la cuenta
 */
class Account extends BaseModel
{
    protected $casts = [
        'type' => AccountType::class,
        'status' => AccountStatus::class,
        'balance' => 'decimal:2',
        'frozen_balance' => 'decimal:2',
        'daily_transfer_limit' => 'decimal:2',
        'monthly_transfer_limit' => 'decimal:2',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    protected $appends = [
        'available_balance',
    ];

    const DAILY_LIMIT_MULTIPLIER = 2;

    const MONTHLY_LIMIT_MULTIPLIER = 2;

    public function getAvailableBalanceAttribute(): int
    {
        return (int) bcsub($this->balance, $this->frozen_balance, 2);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function sentTransfers(): HasMany
    {
        return $this->hasMany(Transfer::class, 'source_account_id');
    }

    public function receivedTransfers(): HasMany
    {
        return $this->hasMany(Transfer::class, 'destination_account_id');
    }

    public function transactionHistories(): HasMany
    {
        return $this->hasMany(TransactionHistory::class);
    }

    public function dailyTransferSummaries(): HasMany
    {
        return $this->hasMany(DailyTransferSummary::class);
    }

    // Function with business logic
    public function TransferInToday(): float
    {
        return $this->receivedTransfers->where('created_at', '>=', now()->startOfDay())->sum('amount') + $this->sentTransfers->where('created_at', '>=', now()->startOfDay())->sum('amount');
    }

    public function TransferInMonth(): float
    {
        return $this->receivedTransfers->where('created_at', '>=', now()->startOfMonth())->sum('amount') + $this->sentTransfers->where('created_at', '>=', now()->startOfMonth())->sum('amount');
    }

    public function BreakLimit(int $amount): bool
    {
        return $this->TransferInToday() + $amount > $this->type->dailyLimit() || $this->TransferInMonth() + $amount > $this->type->monthlyLimit();
    }

    public function CanReceive(int $amount): bool
    {
        return $this->status === AccountStatus::ACTIVE || $this->status === AccountStatus::FROZEN && $this->dailyLimit() + $amount <= $this->daily_transfer_limit && $this->monthlyLimit() + $amount <= $this->monthly_transfer_limit;
    }

    public function CanSend(int $amount): bool
    {
        return $this->status === AccountStatus::ACTIVE && $this->available_balance >= $amount && $this->TransferInToday() + $amount <= $this->type->dailyLimit() && $this->TransferInMonth() + $amount <= $this->type->monthlyLimit();
    }
}
