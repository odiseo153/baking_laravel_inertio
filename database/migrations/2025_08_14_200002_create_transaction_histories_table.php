<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transaction_histories', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('account_id');
            $table->string('transfer_id');
            $table->unsignedTinyInteger('type'); // TransactionType
            $table->decimal('amount', 15, 2);
            $table->decimal('balance_before', 15, 2);
            $table->decimal('balance_after', 15, 2);
            $table->string('description');
            $table->string('performed_by');
            $table->timestamp('created_at')->useCurrent(); // Inmutable, sin updated_at
            $table->softDeletes();

            $table->foreign('account_id')->references('id')->on('accounts');
            $table->foreign('transfer_id')->references('id')->on('transfers');
            $table->foreign('performed_by')->references('id')->on('users');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transaction_histories');
    }
};
