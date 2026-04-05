<?php

namespace App\Services\User;

use App\Repositories\Contracts\UserRepositoryInterface;
use App\Shared\Services\BaseService;

class UserListService extends BaseService
{
    public function __construct(UserRepositoryInterface $repository)
    {
        parent::__construct($repository);
    }

    public function execute(int $perPage)
    {
        return $this->repository->getAll($perPage);
    }
}
