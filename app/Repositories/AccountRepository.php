<?php

namespace App\Repositories;

use App\Models\Account;
use App\Repositories\Contracts\AccountRepositoryInterface;
use App\Shared\Repositories\BaseRepository;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class AccountRepository extends BaseRepository implements AccountRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new Account);
    }

    protected function setupDefaults(): void
    {
        parent::setupDefaults();
        $filters = [
            AllowedFilter::callback('search', function ($query, $value) {
                $query->where('account_number', 'like', '%'.$value.'%')
                    ->orWhereHas('user', function ($query) use ($value) {
                        $query->where('name', 'like', '%'.$value.'%');
                    });
            }),
        ];

        $this->allowedFilters = array_merge($this->allowedFilters, $filters);
    }

    public function getAccountsByUser(string $userId, int $perPage = 15): LengthAwarePaginator
    {
        $perPage = max(1, min($perPage, 1000));

        $query = QueryBuilder::for(
            $this->model->newQuery()->where('user_id', $userId)
        )
            ->allowedFilters(...$this->allowedFilters)
            ->allowedSorts(...$this->allowedSorts)
            ->allowedIncludes(...$this->allowedIncludes)
            ->withCount($this->allowedCounts)
            ->defaultSort($this->defaultSort);

        return $query->paginate($perPage);
    }
}
