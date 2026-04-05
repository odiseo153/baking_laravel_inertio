<?php

namespace App\Models;

use App\Enums\FeeType;
use App\Enums\TransferStatus;
use App\Enums\TransferType;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * Modelo Transfer: representa una operación de movimiento de fondos entre dos cuentas.
 *
 * @property string $id UUID único de la transferencia
 * @property string $reference_code Código único legible (formato: TRF-YYYYMMDD-XXXXXXXX)
 * @property string $source_account_id UUID de la cuenta origen
 * @property string $destination_account_id UUID de la cuenta destino
 * @property string $amount Monto de la transferencia (decimal, mayor a 0)
 * @property string $currency Moneda ISO 4217, debe coincidir con la cuenta origen
 * @property TransferType $type Tipo de transferencia
 * @property TransferStatus $status Estado de la transferencia
 * @property string|null $failure_reason Motivo del fallo (si aplica)
 * @property string $fee Comisión aplicada (decimal)
 * @property FeeType $fee_type Tipo de comisión
 * @property string|null $description Descripción libre del usuario
 * @property Carbon|null $scheduled_at Fecha programada para transferencia futura
 * @property Carbon|null $processed_at Timestamp de procesamiento real
 * @property Carbon|null $expires_at Expiración para aprobaciones pendientes
 * @property string|null $reversed_from_id UUID de la transferencia original (en caso de reversión)
 * @property string|null $idempotency_key Clave para evitar transferencias duplicadas
 * @property Carbon $created_at Fecha de creación
 * @property Carbon $updated_at Fecha de última actualización
 * @property ?Carbon $deleted_at Fecha de eliminación suave
 * @property-read Account $sourceAccount Cuenta origen de la transferencia
 * @property-read Account $destinationAccount Cuenta destino de la transferencia
 * @property-read Transfer|null $reversedFrom Transferencia original que dio origen a esta reversión
 * @property-read Transfer|null $reversal Transferencia de reversión generada a partir de esta
 * @property-read TransferApproval|null $approval Aprobación asociada a esta transferencia
 * @property-read Collection<TransactionHistory> $transactionHistories Movimientos registrados de esta transferencia
 */
class Transfer extends BaseModel
{
    protected $casts = [
        'type' => TransferType::class,
        'status' => TransferStatus::class,
        'fee_type' => FeeType::class,
        'amount' => 'decimal:2',
        'fee' => 'decimal:2',
        'scheduled_at' => 'datetime',
        'processed_at' => 'datetime',
        'expires_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function sourceAccount(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'source_account_id');
    }

    public function destinationAccount(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'destination_account_id');
    }

    public function reversedFrom(): BelongsTo
    {
        return $this->belongsTo(Transfer::class, 'reversed_from_id');
    }

    public function reversal(): HasOne
    {
        return $this->hasOne(Transfer::class, 'reversed_from_id');
    }

    public function approval(): HasOne
    {
        return $this->hasOne(TransferApproval::class);
    }

    public function transactionHistories(): HasMany
    {
        return $this->hasMany(TransactionHistory::class);
    }
}
