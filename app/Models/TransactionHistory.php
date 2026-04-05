<?php

namespace App\Models;

use App\Enums\TransactionType;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Modelo TransactionHistory: registro inmutable de todos los movimientos de una cuenta.
 * Nunca se modifica, solo se inserta.
 *
 * @property string $id UUID único del registro
 * @property string $account_id UUID de la cuenta afectada
 * @property string $transfer_id UUID de la transferencia asociada
 * @property TransactionType $type Tipo de movimiento
 * @property string $amount Monto del movimiento (decimal)
 * @property string $balance_before Saldo antes de la operación
 * @property string $balance_after Saldo después de la operación
 * @property string $description Descripción legible del movimiento
 * @property string $performed_by UUID del usuario que ejecutó la acción
 * @property Carbon $created_at Timestamp inmutable de creación
 * @property ?Carbon $deleted_at Fecha de eliminación suave
 * @property-read Account $account Cuenta afectada por este movimiento
 * @property-read Transfer $transfer Transferencia que originó este movimiento
 * @property-read User $performer Usuario que ejecutó la acción
 */
class TransactionHistory extends BaseModel
{
    const UPDATED_AT = null;

    protected $casts = [
        'type' => TransactionType::class,
        'amount' => 'decimal:2',
        'balance_before' => 'decimal:2',
        'balance_after' => 'decimal:2',
        'created_at' => 'datetime',
    ];

    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class);
    }

    public function transfer(): BelongsTo
    {
        return $this->belongsTo(Transfer::class);
    }

    public function performer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'performed_by');
    }
}
