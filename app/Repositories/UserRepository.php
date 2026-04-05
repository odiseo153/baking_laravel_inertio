<?php

namespace App\Repositories;

use App\Models\User;
use App\Repositories\Contracts\UserRepositoryInterface;
use App\Shared\Repositories\BaseRepository;
use Spatie\QueryBuilder\AllowedFilter;

class UserRepository extends BaseRepository implements UserRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new User);
    }

    protected function setupDefaults(): void
    {
        parent::setupDefaults();
        // Customize AllowedFilter / AllowedSort for User
        $filters = [
            AllowedFilter::callback('status', function ($query, $value) {
                $value = is_array($value) ? $value : [$value];
                $query->whereIn('status', $value);
            }),
            AllowedFilter::callback('role', function ($query, $value) {
                $value = is_array($value) ? $value : [$value];
                $query->whereIn('role', $value);
            }),
            AllowedFilter::callback('kyc_level', function ($query, $value) {
                $value = is_array($value) ? $value : [$value];
                $query->whereIn('kyc_level', $value);
            }),
        ];

        $this->allowedFilters = array_merge($this->allowedFilters, $filters);
    }
}
