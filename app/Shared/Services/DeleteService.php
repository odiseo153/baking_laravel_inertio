<?php

namespace App\Shared\Services;

use App\Shared\Repositories\BaseRepository;

class DeleteService extends BaseService
{
    protected $repository;

    public function __construct(BaseRepository $repository)
    {
        $this->repository = $repository;
    }

    public function execute($id)
    {
        return $this->repository->delete($id);
    }
}
