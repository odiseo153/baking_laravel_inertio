<?php

namespace App\Repositories;

use App\Models\Transfer;
use App\Repositories\Contracts\TransferRepositoryInterface;
use App\Shared\Repositories\BaseRepository;

class TransferRepository extends BaseRepository implements TransferRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new Transfer);
    }

    protected function setupDefaults(): void
    {
        parent::setupDefaults();
        // Customize AllowedFilter / AllowedSort for Transfer
    }
}
