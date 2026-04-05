# baking_laravel_inertio

Aplicación **Banking Transfer System**: práctica de transferencias bancarias, cuentas, roles y límites. Stack **Laravel 13** + **Inertia.js** + **React** + **Fortify**.

Repositorio: [github.com/odiseo153/baking_laravel_inertio](https://github.com/odiseo153/baking_laravel_inertio)

La especificación de dominio y hoja de ruta técnica está en [`banking_transfer_system.md`](banking_transfer_system.md) (orientada a Laravel: Eloquent, Scheduler, eventos, políticas y API objetivo).

## Propósito

Simular operaciones de una institución financiera (cuentas, transferencias, estados, comisiones por tipo de operación y límites por tipo de cuenta) con fines de aprendizaje y evolución incremental hacia el modelo completo del documento de especificación.

## Stack técnico

| Área | Tecnología |
|------|------------|
| Backend | PHP 8.3+, Laravel 13 |
| Frontend | React 19, Inertia.js v3, Tailwind CSS v4, Vite |
| Auth | Laravel Fortify (login, registro, verificación de email, 2FA, recuperación de contraseña) |
| Datos | Eloquent, migraciones (SQLite por defecto en `.env.example`; compatible con MySQL) |
| Consultas filtradas | spatie/laravel-query-builder (repositorios base) |
| Rutas tipadas | laravel/wayfinder |

## Qué puedes hacer hoy en la app

### Autenticación y cuenta

- Registro, inicio de sesión, verificación de email, autenticación en dos factores y flujos de contraseña (Fortify).
- Perfil y apariencia en ajustes (plantilla del starter kit).

### Panel y cuentas

- **Dashboard**: resumen de cuentas del usuario, saldos agregados por moneda, conteo de transferencias y últimas operaciones relacionadas con sus cuentas.
- **Mis cuentas** (`/accounts/my-accounts`): listado de las cuentas del usuario autenticado.
- **Cuentas (listado global)** (`/accounts`): visible para roles **USER** y **ADMIN** — listado paginado de cuentas del sistema.
- **Alta de cuenta** (`/accounts/create`): creación de cuenta (número tipo `ACC-…`, tipo CHECKING/SAVINGS/BUSINESS, moneda, límites, etc.) asociada a un usuario seleccionado.
- **Detalle de cuenta** (`/accounts/{id}`): datos de la cuenta y transferencias entrantes/salientes paginadas.
- **Edición y borrado** de cuenta según las reglas del controlador y servicios.

### Transferencias

- **Listado** paginado con filtros/ordenación vía query string (Spatie Query Builder en el repositorio base).
- **Crear transferencia**: origen, destino, monto, tipo (INTERNAL / EXTERNAL / WIRE), moneda, descripción; generación de **referencia** `TRF-YYYYMMDD-…` y cálculo de **comisión** según el tipo (INTERNAL sin fee, EXTERNAL porcentaje acotado, WIRE fijo + porcentaje).
- **Ver / editar / eliminar** transferencias desde la UI.
- Ajuste de **estado** en la interfaz (incluye estados como `PENDING_APPROVAL` según el flujo actual del backend).

### Usuarios (administración)

- **Listado y detalle** de usuarios para **ADMIN** y **AUDITOR**.
- **Crear, editar y eliminar** usuarios para **ADMIN**.

### API HTTP (`/api/...`)

Existen endpoints REST para **transferencias** y **usuarios** (CRUD) pensados como capa JSON. **No están documentados aquí como producto final** y, en la configuración actual, conviene tratarlos como **integración en desarrollo** (revisar autenticación y políticas antes de exponerlos en producción).

## Qué falta o está solo parcial frente a `banking_transfer_system.md`

Respecto a la especificación en [`banking_transfer_system.md`](banking_transfer_system.md), en el código **aún no** están (o no están terminadas), entre otras:

- **API versionada** (`/api/v1/...`) con **Sanctum** (o similar) y los mismos endpoints y headers (p. ej. `X-Idempotency-Key`) descritos allí.
- **Idempotencia** en creación de transferencias y caducidad de claves.
- Uso pleno de **`frozen_balance`** en transferencias pendientes de aprobación y flujo de **aprobación/rechazo** por administrador como en la especificación (pantallas y reglas de negocio dedicadas).
- **Registro inmutable en `TransactionHistory`** al completar operaciones (el modelo existe; falta el pipeline que lo alimente en cada movimiento).
- **Resúmenes diarios** (`DailyTransferSummary`) actualizados por jobs.
- **Jobs programados** (expiración de aprobaciones, consolidación nocturna, limpieza de idempotencia) — `routes/console.php` no define aún esas tareas.
- **Eventos de dominio** y notificaciones como en la tabla del documento.
- **Reversión de transferencias** (ventana 24 h, reglas de saldo en destino).
- **Congelar / descongelar cuentas** solo por admin y efectos en transferencias pendientes.
- **Reportes y extractos** (CSV/JSON, top senders, comisiones cobradas, etc.).
- **Bloqueo optimista / transacciones** para alta concurrencia (hay campo `version` en cuenta; el flujo de transferencia debe alinearse con el patrón completo).
- **Políticas estrictas por rol** en toda la UI: el menú lateral muestra enlaces de administración a todos los usuarios; el acceso real lo cortan las rutas con `ManagerRoleMiddleware` (puedes recibir 403 si el rol no corresponde).

La lógica de negocio en `TransferCreateService` y métodos de `Account` es **simplificada** respecto al documento; conviene revisarla y alinearla con las reglas numeradas del archivo de especificación a medida que se implementen las fases.

## Requisitos

- PHP **8.3+** con extensiones habituales de Laravel (`openssl`, `pdo`, `mbstring`, `tokenizer`, `xml`, `ctype`, `json`, `bcmath` recomendable para decimales)
- [Composer](https://getcomposer.org/)
- [Node.js](https://nodejs.org/) **22+** (o compatible con el `package.json`) y npm

## Instalación

Desde la raíz del proyecto:

```bash
composer install
```

Si no existe `.env`:

```bash
copy .env.example .env
php artisan key:generate
```

Base de datos: por defecto el ejemplo usa **SQLite**. Asegúrate de que exista el fichero:

```bash
type nul > database\database.sqlite
```

O configura MySQL/MariaDB en `.env` (`DB_CONNECTION=mysql`, credenciales, etc.).

Migraciones (y datos de prueba opcionales):

```bash
php artisan migrate
php artisan db:seed
```

El seeder crea usuarios de prueba (incluye `admin@banking.test`). Las contraseñas generadas por el factory unifican el valor **`password`** (`database/factories/UserFactory.php`).

Frontend:

```bash
npm install
npm run build
```

Para desarrollo con recarga de Vite:

```bash
npm run dev
```

## Ejecución

### Opción recomendada (todo en uno)

El `composer.json` incluye un script que levanta servidor PHP, cola y Vite:

```bash
composer dev
```

### Opción manual

En dos terminales:

```bash
php artisan serve
```

```bash
npm run dev
```

Si usas colas o jobs en el futuro, en otra terminal: `php artisan queue:listen`.

Abre la URL que indique `artisan serve` (por defecto `http://127.0.0.1:8000`).

## Tests y calidad

```bash
composer test
```

Incluye Pint, tests Pest y comprobaciones configuradas en el script `test` del `composer.json`.

## Documentación de negocio

La especificación funcional detallada (entidades, límites, estados, comisiones, API objetivo) está en **[`banking_transfer_system.md`](banking_transfer_system.md)**.

---

MIT License (mismo marco que el Laravel starter kit base).
