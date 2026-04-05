<?php

namespace App\Services\Account;

use App\Repositories\Contracts\AccountRepositoryInterface;
use App\Shared\Services\BaseService;

class AccountsByUserService extends BaseService
{
    public function __construct(AccountRepositoryInterface $repository)
    {
        parent::__construct($repository);
    }

    public function execute(string|int $userId, int $perPage = 15)
    {
        return $this->repository->getAccountsByUser((string) $userId, $perPage);
    }
}
