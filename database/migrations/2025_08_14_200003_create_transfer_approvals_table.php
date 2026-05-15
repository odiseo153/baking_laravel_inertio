<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transfer_approvals', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('transfer_id');
            $table->string('reviewed_by');
            $table->unsignedTinyInteger('decision'); // ApprovalDecision
            $table->text('notes')->nullable();
            $table->timestamp('reviewed_at');
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('transfer_id')->references('id')->on('transfers')->onDelete('cascade');
            $table->foreign('reviewed_by')->references('id')->on('users');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transfer_approvals');
    }
};
