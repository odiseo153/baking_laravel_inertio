<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('daily_transfer_summaries', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('account_id');
            $table->date('date');
            $table->decimal('total_amount_sent', 15, 2)->default(0.00);
            $table->unsignedInteger('total_count')->default(0);
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['account_id', 'date']); // Una entrada por cuenta por día
            $table->foreign('account_id')->references('id')->on('accounts')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('daily_transfer_summaries');
    }
};
