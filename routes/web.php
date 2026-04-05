<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\TransferController;
use App\Http\Controllers\UserController;
use App\Http\Middleware\ManagerRoleMiddleware;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::get('transfers', [TransferController::class, 'index'])->name('transfers.index');
    Route::get('transfers/create', [TransferController::class, 'create'])->name('transfers.create');
    Route::post('transfers', [TransferController::class, 'store'])->name('transfers.store');
    Route::get('transfers/{transfer}', [TransferController::class, 'show'])->name('transfers.show');
    Route::get('transfers/{transfer}/edit', [TransferController::class, 'edit'])->name('transfers.edit');
    Route::put('transfers/{transfer}', [TransferController::class, 'update'])->name('transfers.update');
    Route::delete('transfers/{transfer}', [TransferController::class, 'destroy'])->name('transfers.destroy');

    Route::get('accounts/my-accounts', [AccountController::class, 'myAccounts'])->name('accounts.my-accounts');

    Route::get('accounts', [AccountController::class, 'index'])->name('accounts.index')->middleware(ManagerRoleMiddleware::class.':ROLE_ADMIN,ROLE_USER');
    Route::get('accounts/create', [AccountController::class, 'create'])->name('accounts.create')->middleware(ManagerRoleMiddleware::class.':ROLE_ADMIN,ROLE_USER');
    Route::post('accounts', [AccountController::class, 'store'])->name('accounts.store')->middleware(ManagerRoleMiddleware::class.':ROLE_ADMIN,ROLE_USER');
    Route::get('accounts/{account}', [AccountController::class, 'show'])->name('accounts.show');
    Route::get('accounts/{account}/edit', [AccountController::class, 'edit'])->name('accounts.edit');
    Route::put('accounts/{account}', [AccountController::class, 'update'])->name('accounts.update');
    Route::delete('accounts/{account}', [AccountController::class, 'destroy'])->name('accounts.destroy');

    Route::get('users', [UserController::class, 'index'])->name('users.index')->middleware(ManagerRoleMiddleware::class.':ROLE_ADMIN,ROLE_AUDITOR');
    Route::get('users/create', [UserController::class, 'create'])->name('users.create')->middleware(ManagerRoleMiddleware::class.':ROLE_ADMIN');
    Route::post('users', [UserController::class, 'store'])->name('users.store')->middleware(ManagerRoleMiddleware::class.':ROLE_ADMIN');
    Route::get('users/{user}', [UserController::class, 'show'])->name('users.show')->middleware(ManagerRoleMiddleware::class.':ROLE_ADMIN,ROLE_AUDITOR');
    Route::get('users/{user}/edit', [UserController::class, 'edit'])->name('users.edit')->middleware(ManagerRoleMiddleware::class.':ROLE_ADMIN');
    Route::put('users/{user}', [UserController::class, 'update'])->name('users.update')->middleware(ManagerRoleMiddleware::class.':ROLE_ADMIN');
    Route::delete('users/{user}', [UserController::class, 'destroy'])->name('users.destroy')->middleware(ManagerRoleMiddleware::class.':ROLE_ADMIN');
});

require __DIR__.'/settings.php';
