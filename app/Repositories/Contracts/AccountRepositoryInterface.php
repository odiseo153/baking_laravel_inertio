<?php

namespace App\Repositories\Contracts;

use App\Shared\Repositories\BaseInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

interface AccountRepositoryInterface extends BaseInterface
{
    public function getAccountsByUser(string $userId, int $perPage = 15): LengthAwarePaginator;
}
