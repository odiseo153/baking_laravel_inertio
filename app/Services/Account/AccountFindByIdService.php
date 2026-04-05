<?php

namespace App\Services\Account;

use App\Repositories\Contracts\AccountRepositoryInterface;
use App\Shared\Services\BaseService;

class AccountFindByIdService extends BaseService
{
    public function __construct(AccountRepositoryInterface $repository)
    {
        parent::__construct($repository);
    }

    public function execute($id)
    {
        return $this->repository->findById($id);
    }
}
