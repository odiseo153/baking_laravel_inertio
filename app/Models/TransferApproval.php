<?php

namespace App\Models;

use App\Enums\ApprovalDecision;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Modelo TransferApproval: registro de aprobación o rechazo de transferencias de alto monto.
 *
 * @property string $id UUID único de la aprobación
 * @property string $transfer_id UUID de la transferencia asociada
 * @property string $reviewed_by UUID del administrador que revisó la transferencia
 * @property ApprovalDecision $decision Decisión tomada
 * @property string|null $notes Justificación de la decisión
 * @property Carbon $reviewed_at Timestamp de la revisión
 * @property Carbon $created_at Fecha de creación
 * @property Carbon $updated_at Fecha de última actualización
 * @property ?Carbon $deleted_at Fecha de eliminación suave
 * @property-read Transfer $transfer Transferencia que fue revisada
 * @property-read User $reviewer Administrador que realizó la revisión
 */
class TransferApproval extends BaseModel
{
    protected $casts = [
        'decision' => ApprovalDecision::class,
        'reviewed_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function transfer(): BelongsTo
    {
        return $this->belongsTo(Transfer::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
