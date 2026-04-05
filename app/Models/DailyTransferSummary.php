<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Modelo DailyTransferSummary: resumen por cuenta y día para control eficiente de límites diarios.
 *
 * @property string $id UUID único del resumen
 * @property string $account_id UUID de la cuenta asociada
 * @property Carbon $date Fecha del resumen
 * @property string $total_amount_sent Suma total de transferencias enviadas ese día (decimal)
 * @property int $total_count Cantidad de transferencias realizadas ese día
 * @property Carbon $created_at Fecha de creación
 * @property Carbon $updated_at Fecha de última actualización
 * @property ?Carbon $deleted_at Fecha de eliminación suave
 * @property-read Account $account Cuenta bancaria a la que pertenece este resumen
 */
class DailyTransferSummary extends BaseModel
{
    protected $casts = [
        'date' => 'date',
        'total_amount_sent' => 'decimal:2',
        'total_count' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Cuenta bancaria a la que pertenece este resumen diario.
     */
    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class);
    }
}
