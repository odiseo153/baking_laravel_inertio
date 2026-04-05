<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UserStoreRequest;
use App\Http\Requests\UserUpdateRequest;
use App\Http\Resources\UserResource;
use App\Services\User\UserCreateService;
use App\Services\User\UserDeleteService;
use App\Services\User\UserFindByIdService;
use App\Services\User\UserListService;
use App\Services\User\UserUpdateService;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function __construct(
        protected UserListService $listService,
        protected UserCreateService $createService,
        protected UserFindByIdService $findByIdService,
        protected UserUpdateService $updateService,
        protected UserDeleteService $deleteService,
    ) {}

    protected function getPerPage(Request $request, int $default = 15, int $max = 1000): int
    {
        $perPage = (int) $request->query('per_page', $default);

        return max(1, min($perPage, $max));
    }

    public function index(Request $request)
    {
        $items = $this->listService->execute($this->getPerPage($request));

        return UserResource::collection($items);
    }

    public function store(UserStoreRequest $request)
    {
        $item = $this->createService->execute($request->validated());

        return new UserResource($item);
    }

    public function show(string $user)
    {
        $item = $this->findByIdService->execute($user);

        return new UserResource($item);
    }

    public function update(UserUpdateRequest $request, string $user)
    {
        $item = $this->updateService->execute($user, $request->validated());

        return new UserResource($item);
    }

    public function destroy(string $user)
    {
        $this->deleteService->execute($user);

        return response()->json(['message' => 'Resource deleted successfully'], 200);
    }
}
