<?php

namespace App\Services\User;

use App\Repositories\Contracts\UserRepositoryInterface;
use App\Shared\Services\BaseService;

class UserCreateService extends BaseService
{
    public function __construct(UserRepositoryInterface $repository)
    {
        parent::__construct($repository);
    }

    public function execute(array $data)
    {
        return $this->repository->create($data);
    }
}
