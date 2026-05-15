<?php

namespace App\Models;

use App\Enums\KycLevel;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * Modelo User: representa un usuario del sistema bancario.
 *
 * @property string $id UUID único del usuario
 * @property string $name Nombre completo
 * @property string $username Nombre de usuario único, usado para login
 * @property string $email Correo electrónico único y validado
 * @property string $password Contraseña almacenada con BCrypt
 * @property UserRole $role Rol del usuario
 * @property UserStatus $status Estado de la cuenta
 * @property KycLevel $kyc_level Nivel KYC (afecta límites de operación)
 * @property Carbon $created_at Fecha de creación
 * @property Carbon $updated_at Fecha de última actualización
 * @property ?Carbon $deleted_at Fecha de eliminación suave
 * @property-read Collection<Account> $accounts Cuentas bancarias del usuario
 */
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasUuids, Notifiable, TwoFactorAuthenticatable;

    protected $keyType = 'string';

    public $incrementing = false;

    protected $guarded = [];

    protected $hidden = [
        'password',
        'two_factor_secret',
        'two_factor_recovery_codes',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'two_factor_confirmed_at' => 'datetime',
        'role' => UserRole::class,
        'status' => UserStatus::class,
        'kyc_level' => KycLevel::class,
    ];

    public function accounts(): HasMany
    {
        return $this->hasMany(Account::class);
    }
}
