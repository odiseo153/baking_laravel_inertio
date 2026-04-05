<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\TransferStoreRequest;
use App\Http\Requests\TransferUpdateRequest;
use App\Http\Resources\TransferResource;
use App\Services\Transfer\TransferCreateService;
use App\Services\Transfer\TransferDeleteService;
use App\Services\Transfer\TransferFindByIdService;
use App\Services\Transfer\TransferListService;
use App\Services\Transfer\TransferUpdateService;
use Illuminate\Http\Request;

class TransferController extends Controller
{
    public function __construct(
        protected TransferListService $listService,
        protected TransferCreateService $createService,
        protected TransferFindByIdService $findByIdService,
        protected TransferUpdateService $updateService,
        protected TransferDeleteService $deleteService,
    ) {}

    protected function getPerPage(Request $request, int $default = 15, int $max = 1000): int
    {
        $perPage = (int) $request->query('per_page', $default);

        return max(1, min($perPage, $max));
    }

    public function index(Request $request)
    {
        $items = $this->listService->execute($this->getPerPage($request));

        return TransferResource::collection($items);
    }

    public function store(TransferStoreRequest $request)
    {
        $item = $this->createService->execute($request->validated());

        return new TransferResource($item);
    }

    public function show(string $transfer)
    {
        $item = $this->findByIdService->execute($transfer);

        return new TransferResource($item);
    }

    public function update(TransferUpdateRequest $request, string $transfer)
    {
        $item = $this->updateService->execute($transfer, $request->validated());

        return new TransferResource($item);
    }

    public function destroy(string $transfer)
    {
        $this->deleteService->execute($transfer);

        return response()->json(['message' => 'Resource deleted successfully'], 200);
    }
}
