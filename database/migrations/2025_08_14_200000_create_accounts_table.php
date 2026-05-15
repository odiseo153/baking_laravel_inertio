<?php

use App\Enums\AccountStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('accounts', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('account_number', 20)->unique(); // ACC-XXXXXXXXXX
            $table->string('name')->nullable(); // Name of the account
            $table->string('user_id');
            $table->unsignedTinyInteger('type');                                           // AccountType
            $table->decimal('balance', 15, 2)->default(0.00);
            $table->decimal('frozen_balance', 15, 2)->default(0.00);
            $table->unsignedTinyInteger('status')->default(AccountStatus::ACTIVE->value); // AccountStatus
            $table->decimal('daily_transfer_limit', 15, 2);
            $table->decimal('monthly_transfer_limit', 15, 2);
            $table->string('currency', 3)->default('USD'); // ISO 4217
            $table->unsignedInteger('version')->default(0); // Optimistic Locking
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('accounts');
    }
};
