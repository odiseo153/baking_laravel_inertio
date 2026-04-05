<?php

namespace App\Services\Transfer;

use App\Repositories\Contracts\TransferRepositoryInterface;
use App\Shared\Services\BaseService;

class TransferFindByIdService extends BaseService
{
    public function __construct(TransferRepositoryInterface $repository)
    {
        parent::__construct($repository);
    }

    public function execute($id)
    {
        return $this->repository->findById($id);
    }
}
