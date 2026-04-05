<?php

namespace App\Shared\Services;

use App\Shared\Repositories\BaseRepository;

class FindByIdService extends BaseService
{
    protected $repository;

    public function __construct(BaseRepository $repository)
    {
        $this->repository = $repository;
    }

    public function execute($id)
    {
        return $this->repository->findById($id);
    }
}
