<?php

namespace App\Services\Transfer;

use App\Enums\TransferStatus;
use App\Repositories\Contracts\TransferRepositoryInterface;
use App\Shared\Services\BaseService;

class TransferUpdateService extends BaseService
{
    public function __construct(TransferRepositoryInterface $repository)
    {
        parent::__construct($repository);
    }

    public function execute($id, array $data)
    {
        $status = isset($data['status'])
            ? ($data['status'] instanceof TransferStatus ? $data['status'] : TransferStatus::tryFrom((int) $data['status']))
            : null;

        $transfer = $this->repository->findById($id);

        if ($status === TransferStatus::COMPLETED && $transfer->status !== TransferStatus::PROCESSING) {
            throw new \Exception('The transfer is not in processing status.');
        }

        if ($status === TransferStatus::PENDING_APPROVAL && $transfer->status !== TransferStatus::PENDING) {
            throw new \Exception('The transfer is not in pending approval status.');
        }

        if ($status === TransferStatus::PROCESSING && $transfer->status !== TransferStatus::PENDING_APPROVAL) {
            throw new \Exception('The transfer is not in completed status.');
        }

        if ($status === TransferStatus::REVERSED) {
            if ($transfer->status !== TransferStatus::COMPLETED) {
                throw new \Exception('The transfer is not in completed status.');
            }
            if ($transfer->processed_at === null && $transfer->processed_at->addHours(24) < now()) {
                throw new \Exception('The transfer passed the 24 hours limit.');
            }

            if (! $transfer->destinationAccount->canSend((int) $transfer->amount)) {
                throw new \Exception('The destination account does not have enough available balance or has reached its transfer limit.');
            }

        }

        return $this->repository->update($id, $data);
    }
}
