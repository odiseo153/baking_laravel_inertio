<?php

namespace App\Services\Transfer;

use App\Repositories\Contracts\TransferRepositoryInterface;
use App\Shared\Services\BaseService;

class TransferListService extends BaseService
{
    public function __construct(TransferRepositoryInterface $repository)
    {
        parent::__construct($repository);
    }

    public function execute(int $perPage)
    {
        return $this->repository->getAll($perPage);
    }
}
