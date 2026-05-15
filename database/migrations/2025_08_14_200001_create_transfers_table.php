<?php

use App\Enums\FeeType;
use App\Enums\TransferStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transfers', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('reference_code', 30)->unique(); // TRF-YYYYMMDD-XXXXXXXX
            $table->string('source_account_id');
            $table->string('destination_account_id');
            $table->decimal('amount', 15, 2);
            $table->string('currency', 3);
            $table->unsignedTinyInteger('type');                                             // TransferType
            $table->unsignedTinyInteger('status')->default(TransferStatus::PENDING->value); // TransferStatus
            $table->string('failure_reason')->nullable();
            $table->decimal('fee', 15, 2)->default(0.00);
            $table->unsignedTinyInteger('fee_type')->default(FeeType::FLAT->value);         // FeeType
            $table->string('description')->nullable();
            $table->timestamp('scheduled_at')->nullable();
            $table->timestamp('processed_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->string('reversed_from_id')->nullable();
            $table->string('idempotency_key')->nullable()->index();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('source_account_id')->references('id')->on('accounts');
            $table->foreign('destination_account_id')->references('id')->on('accounts');
            $table->foreign('reversed_from_id')->references('id')->on('transfers')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transfers');
    }
};
