<?php

namespace App\Shared\Repositories;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;

interface BaseInterface
{
    public function create(array $data);

    public function getAll(int $perPage): LengthAwarePaginator;

    public function findById($id);

    public function update($id, array $data);

    public function delete($id);
}
