<?php

namespace App\Services\User;

use App\Repositories\Contracts\UserRepositoryInterface;
use App\Shared\Services\BaseService;

class UserFindByIdService extends BaseService
{
    public function __construct(UserRepositoryInterface $repository)
    {
        parent::__construct($repository);
    }

    public function execute($id)
    {
        return $this->repository->findById($id);
    }
}
