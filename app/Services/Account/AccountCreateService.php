<?php

namespace App\Services\Account;

use App\Repositories\Contracts\AccountRepositoryInterface;
use App\Shared\Services\BaseService;

class AccountCreateService extends BaseService
{
    public function __construct(AccountRepositoryInterface $repository)
    {
        parent::__construct($repository);
    }

    public function execute(array $data)
    {
        return $this->repository->create($data);
    }
}
