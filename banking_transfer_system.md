**BANKING TRANSFER SYSTEM**

Documento de lógica de negocio, API objetivo y stack **Laravel**

Versión 1.1 | Proyecto portfolio Laravel + Inertia

PHP 8.3+ • Laravel 13 • Eloquent • Fortify • Inertia (React) • MySQL/SQLite

# **1. Visión general del proyecto**

Banking Transfer System es un sistema de transferencias bancarias que simula la lógica de una institución financiera. El objetivo es practicar conceptos avanzados en **Laravel**: transacciones de base de datos, concurrencia (p. ej. bloqueo optimista), eventos de dominio, autorización por roles, colas, **Scheduler** y pruebas (Pest).

| |
| --- |
| **Tecnologías principales (implementación Laravel)** |
| Backend: PHP 8.3+ \| Laravel 13 |
| Web UI: Inertia.js v3 + React + Vite + Tailwind CSS |
| Autenticación web: Laravel Fortify (sesión, 2FA, verificación de email) |
| API JSON (objetivo / evolución): Laravel Sanctum o tokens API + `auth:sanctum` en `routes/api.php` |
| Datos: Eloquent ORM \| migraciones \| factories/seeders |
| Consultas listados: spatie/laravel-query-builder |
| Rutas tipadas frontend: laravel/wayfinder |
| Jobs: colas (`ShouldQueue`) + `Illuminate\Console\Scheduling\Schedule` |
| Testing: Pest 4 + Laravel HTTP tests |

# **2. Entidades del dominio**

Los modelos viven en `app/Models/`; las migraciones en `database/migrations/`. Los nombres de columnas en base de datos siguen `snake_case` (convención Laravel).

## **2.1 User (usuario)**

Representa a un usuario del sistema. Puede tener múltiples cuentas bancarias.

- `id` — UUID (`HasUuids`)
- `username` — único, usado para login
- `email` — único, validado con formato
- `password` — hash (cast `hashed` / bcrypt)
- `role` — enum PHP: `ROLE_USER` \| `ROLE_ADMIN` \| `ROLE_AUDITOR`
- `status` — enum: `ACTIVE` \| `SUSPENDED` \| `CLOSED`
- `kyc_level` — enum: `BASIC` \| `VERIFIED` \| `FULL` (afecta límites de operación)
- `created_at` / `updated_at`

## **2.2 Account (cuenta bancaria)**

Cada cuenta pertenece a un usuario (`user_id`). Tipos con distintos límites y reglas.

- `id` — UUID
- `account_number` — generado automáticamente, único, formato: `ACC-XXXXXXXXXX`
- `user_id` — FK a `users`
- `type` — enum: `CHECKING` \| `SAVINGS` \| `BUSINESS`
- `balance` — decimal (cast `decimal:2`), nunca negativo
- `frozen_balance` — monto reservado por transferencias pendientes
- `available_balance` — atributo calculado: `balance - frozen_balance` (no persistir duplicado salvo que se decida denormalizar)
- `status` — enum: `ACTIVE` \| `FROZEN` \| `CLOSED`
- `daily_transfer_limit` / `monthly_transfer_limit`
- `currency` — ISO 4217 (USD, EUR, DOP…)
- `version` — entero para **bloqueo optimista** (columna `version` en actualizaciones concurrentes)
- `created_at` / `updated_at`

| |
| --- |
| **Regla crítica de montos en PHP** |
| No usar `float` para dinero en lógica de negocio. Preferir `string` + **`bcmath`** (`bcadd`, `bcsub`, `bcmul`, `bccomp`) o tipos decimal de BD con casts `decimal:2`. Redondeo bancario: documentar `BCMath` scale y modo (p. ej. HALF_EVEN a nivel de aplicación). |

## **2.3 Transfer (transferencia)**

- `id` — UUID
- `reference_code` — único legible: `TRF-YYYYMMDD-XXXXXXXX`
- `source_account_id` / `destination_account_id` — FK a `accounts`
- `amount` — decimal > 0
- `currency` — coincide con cuenta origen
- `type` — enum: `INTERNAL` \| `EXTERNAL` \| `WIRE`
- `status` — enum: `PENDING` \| `PENDING_APPROVAL` \| `PROCESSING` \| `COMPLETED` \| `FAILED` \| `REVERSED`
- `failure_reason`, `fee`, `fee_type`, `description`
- `scheduled_at`, `processed_at`, `expires_at`
- `reversed_from_id` — FK self-reference
- `idempotency_key` — opcional, anti-duplicados
- `created_at` / `updated_at`

## **2.4 TransactionHistory (auditoría)**

Registro **solo inserción** (no actualizar filas salvo corrección administrativa excepcional fuera del flujo normal).

- `id` — UUID
- `account_id`, `transfer_id`
- `type` — `DEBIT` \| `CREDIT` \| `FEE` \| `REVERSAL`
- `amount`, `balance_before`, `balance_after`
- `description`, `performed_by` (user id)
- `created_at`

## **2.5 TransferApproval (aprobación)**

- `id` — UUID
- `transfer_id`, `reviewed_by`, `decision` (`APPROVED` \| `REJECTED`), `notes`, `reviewed_at`

## **2.6 DailyTransferSummary (resumen diario)**

- `id` — UUID
- `account_id`, `date`, `total_amount_sent`, `total_count`

# **3. Lógica de negocio**

## **3.1 Límites por tipo de cuenta**

Si el usuario tiene KYC `FULL`, los límites pueden multiplicarse (p. ej. ×2) — implementar en `Account` / `User` o servicio dedicado.

| **Tipo** | **Límite diario** | **Límite mensual** | **Aprobación si monto >** |
| --- | --- | --- | --- |
| **CHECKING** | $5,000.00 | $50,000.00 | $3,000 |
| **SAVINGS** | $2,000.00 | $20,000.00 | $1,500 |
| **BUSINESS** | $50,000.00 | $500,000.00 | $25,000 |

## **3.2 Reglas de validación de transferencia**

Orden sugerido (cualquier fallo → rechazo con mensaje claro, idealmente **Form Request** + excepciones de dominio):

1. Cuenta origen existe y `status === ACTIVE`.
2. Cuenta destino existe y `ACTIVE` o `FROZEN` (solo recibe).
3. Monto > 0 y máximo 2 decimales.
4. `available_balance >= amount + fee`.
5. Moneda de la transferencia = moneda cuenta origen.
6. Suma enviada hoy + amount ≤ límite diario.
7. Suma enviada en el mes + amount ≤ límite mensual.
8. `source_account_id !== destination_account_id`.
9. Si amount > umbral del tipo → `PENDING_APPROVAL` (y congelar saldo en `frozen_balance` según diseño).
10. Si llega `idempotency_key` repetida en ventana (7 días) → devolver transferencia existente.

## **3.3 Flujo de estados**

Igual que la especificación funcional estándar: `PENDING` → `PENDING_APPROVAL` / `PROCESSING` / `FAILED`; tras procesar → `COMPLETED` o `FAILED`; reversión posible solo desde `COMPLETED` en ventana definida.

## **3.4 Comisiones (fees)**

- **INTERNAL** (mismo titular / regla de negocio): sin comisión.
- **EXTERNAL**: 0.5% del monto, mín. $0.25, máx. $15.00.
- **WIRE**: $5.00 fijos + 0.2% del monto.

Implementación de referencia: método en `App\Enums\TransferType` (`calculateFee`) o servicio `FeeCalculator`.

## **3.5 Reversión, cuentas FROZEN, idempotencia**

Misma semántica que el documento original: ventana 24 h, permisos, saldo suficiente en destino, una sola reversión por transferencia original, eventos para auditoría.

## **3.6 Jobs programados (Laravel Scheduler)**

Definir en `routes/console.php` o `bootstrap/app.php` (`withScheduling`):

| Tarea | Frecuencia sugerida |
| --- | --- |
| Expirar `PENDING_APPROVAL` tras `expires_at` | Cada hora |
| Consolidar `DailyTransferSummary` | Diario (medianoche) |
| Limpiar registros de idempotencia > 7 días | Diario |

Ejecutar en producción: `php artisan schedule:work` o cron `* * * * * php artisan schedule:run`.

## **3.7 Eventos de dominio (Laravel)**

Publicar con `Event::dispatch()` o `event()` clases en `app/Events/`; listeners en `app/Listeners/` (posiblemente `ShouldQueue` para notificaciones).

Sustituyen el concepto de *Spring ApplicationEvent*: `TransferCompleted`, `TransferFailed`, `TransferPendingApproval`, `AccountFrozen`, `TransferReversed`, etc.

## **3.8 Seguridad y roles**

- **Web**: middleware `auth`, políticas `Policy` por modelo, o middleware personalizado (p. ej. comprobación de rol como `ManagerRoleMiddleware`).
- **API**: `auth:sanctum` + abilities o políticas; no exponer datos de otros usuarios sin rol `ADMIN` / `AUDITOR`.

| **Rol** | **Permisos (objetivo)** |
| --- | --- |
| **ROLE_USER** | Cuentas propias; transferencias propias; reversiones propias. |
| **ROLE_ADMIN** | Gestión amplia, aprobaciones, congelar cuentas, reportes. |
| **ROLE_AUDITOR** | Solo lectura global. |

# **4. API y rutas (objetivo)**

La app actual expone principalmente **rutas web** con Inertia (`routes/web.php`). La API REST “ideal” del dominio puede alinearse así:

- Prefijo versionado: `Route::prefix('api/v1')->group(...)` con controladores en `App\Http\Controllers\Api\`.
- Autenticación: **Sanctum** (SPA + tokens) o **Passport** si se requiere OAuth2 completo.

Tablas de endpoints del documento original (registro, login con token, cuentas, transferencias, reportes) siguen siendo la **referencia funcional**; mapear métodos HTTP a `Route::get/post/put/patch` y Form Requests en `App\Http\Requests\`.

**Headers**: `X-Idempotency-Key` en `POST /transfers` — middleware que resuelva duplicados.

# **5. Estructura de carpetas sugerida (Laravel)**

| Ruta | Contenido |
| --- | --- |
| `app/Models/` | `User`, `Account`, `Transfer`, `TransactionHistory`, … |
| `app/Http/Controllers/` | Controladores web Inertia + `Api/` |
| `app/Http/Requests/` | Validación (Store/Update) |
| `app/Http/Middleware/` | Roles, idempotencia, etc. |
| `app/Policies/` | Autorización por modelo |
| `app/Services/` | Casos de uso (crear transferencia, aprobar, revertir) |
| `app/Repositories/` | Consultas complejas / Query Builder |
| `app/Events/` y `app/Listeners/` | Dominio y auditoría asíncrona |
| `app/Jobs/` | Tareas pesadas en cola |
| `database/migrations/`, `database/seeders/` | Esquema y datos de prueba |
| `resources/js/pages/` | Páginas Inertia (React) |
| `routes/web.php`, `routes/api.php`, `routes/console.php` | Entrada HTTP y scheduler |

# **6. Conceptos clave en Laravel**

## **6.1 Transacciones y concurrencia**

- Envolver el procesamiento de transferencia en `DB::transaction(function () { ... })`.
- Para carreras críticas, valorar `lockForUpdate()` en la fila de cuenta al leer saldo, además de columna `version` y reintento en conflicto optimista.
- Un fallo dentro del closure revierte todo el batch.

## **6.2 Autorización**

- `Gate::define` o clases `Policy` (`view`, `update`, `transfer`).
- Middleware de ruta: `can:`, `middleware(['role:admin'])` (si se usa paquete de roles) o middleware propio.

## **6.3 Eventos y colas**

- `event(new TransferCompleted($transfer))` desde el servicio tras commit lógico.
- Listeners `ShouldQueue` para email/logs sin bloquear la respuesta HTTP.

## **6.4 Scheduler**

- `Schedule::command(...)->hourly()` / `->dailyAt('00:00')` en `routes/console.php`.

## **6.5 Listados filtrados**

- Spatie Query Builder en repositorios o controladores API; paginación con `paginate()` en todos los índices.

## **6.6 Orden de implementación recomendado**

1. Fortify + usuarios + roles en modelo `User`.
2. CRUD cuentas + validaciones de negocio + políticas.
3. Creación de transferencias + `DB::transaction` + fee + estados.
4. `TransactionHistory` al completar + eventos.
5. Flujo `PENDING_APPROVAL` + endpoints/pantallas admin.
6. Reversión.
7. Listeners de auditoría.
8. Jobs y Scheduler.
9. Reportes y export CSV/JSON.
10. Tests Pest (HTTP, unitarios de servicios, base de datos).

---

**Banking Transfer System** — Documento orientado a implementación en **Laravel** (dominio compartido con el README del repositorio).
