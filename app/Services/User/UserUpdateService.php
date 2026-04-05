<?php

namespace App\Services\User;

use App\Enums\KycLevel;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Repositories\Contracts\UserRepositoryInterface;
use App\Shared\Services\BaseService;

class UserUpdateService extends BaseService
{
    public function __construct(UserRepositoryInterface $repository)
    {
        parent::__construct($repository);
    }

    public function execute($id, array $data)
    {
        if (empty($data['password'] ?? '')) {
            unset($data['password']);
        }

        $data['role'] = UserRole::from((int) $data['role']);
        $data['status'] = UserStatus::from((int) $data['status']);
        $data['kyc_level'] = KycLevel::from((int) $data['kyc_level']);

        return $this->repository->update($id, $data);
    }
}
