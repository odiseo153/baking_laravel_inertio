<?php

namespace App\Services\Transfer;

use App\Enums\TransferStatus;
use App\Enums\TransferType;
use App\Models\Transfer;
use App\Repositories\Contracts\AccountRepositoryInterface;
use App\Repositories\Contracts\TransferRepositoryInterface;
use App\Shared\Services\BaseService;
use Illuminate\Support\Str;

class TransferCreateService extends BaseService
{
    public function __construct(TransferRepositoryInterface $repository, private AccountRepositoryInterface $accountRepository)
    {
        parent::__construct($repository);
    }

    public function execute(array $data)
    {
        if (isset($data['scheduled_at']) && $data['scheduled_at'] === '') {
            unset($data['scheduled_at']);
        }

        if (empty($data['reference_code'])) {
            $data['reference_code'] = $this->generateReferenceCode();
        }

        if (isset($data['type'], $data['amount']) && (! array_key_exists('fee', $data) || $data['fee'] === null || $data['fee'] === '')) {
            $type = TransferType::from((int) $data['type']);
            $data['fee'] = number_format($type->calculateFee((float) $data['amount']), 2, '.', '');
        }

        $destinationAccount = $this->accountRepository->findById($data['destination_account_id']);
        $sourceAccount = $this->accountRepository->findById($data['source_account_id']);
        $status = TransferStatus::PROCESSING;
        $description = '';

        if (! $destinationAccount->CanReceive($data['amount'])) {
            $status = TransferStatus::FAILED;
            $description = 'The destination account does not have enough available balance or has reached its transfer limit.';
        }

        if ($destinationAccount->BreakLimit($data['amount'])) {
            $status = TransferStatus::FAILED;
            $description = 'The destination account has reached its transfer limit. Please try again later.';
        }

        if (! $sourceAccount->CanSend($data['amount'])) {
            $status = TransferStatus::FAILED;
            $description = 'The source account does not have enough available balance or has reached its transfer limit.';
        }

        if ($sourceAccount->BreakLimit($data['amount'])) {
            $status = TransferStatus::FAILED;
            $description = 'The source account has reached its transfer limit. Please try again later.'.$sourceAccount->TransferInToday().' + '.$data['amount'].' > '.$sourceAccount->type->dailyLimit();
        }

        if ($destinationAccount->type->approvalThreshold() > $data['amount']) {
            $status = TransferStatus::PENDING_APPROVAL;
            $description = 'The destination account has reached its approval threshold. Please wait for approval.';
        }

        if (in_array($status, [TransferStatus::PROCESSING])) {

            $this->accountRepository->update($sourceAccount->id, [
                'balance' => $sourceAccount->balance - $data['amount'],
            ]);

            $this->accountRepository->update($destinationAccount->id, [
                'balance' => $destinationAccount->balance + $data['amount'],
            ]);
        }

        $data['description'] = $description;
        $data['status'] = $status;

        return $this->repository->create($data);
    }

    private function generateReferenceCode(): string
    {
        do {
            $code = 'TRF-'.now()->format('Ymd').'-'.strtoupper(Str::random(8));
        } while (Transfer::query()->where('reference_code', $code)->exists());

        return $code;
    }
}
