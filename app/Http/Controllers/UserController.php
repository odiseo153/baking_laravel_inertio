<?php

namespace App\Http\Controllers;

use App\Http\Requests\UserStoreRequest;
use App\Http\Requests\UserUpdateRequest;
use App\Http\Resources\AccountResource;
use App\Services\User\UserCreateService;
use App\Services\User\UserDeleteService;
use App\Services\User\UserFindByIdService;
use App\Services\User\UserListService;
use App\Services\User\UserUpdateService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function __construct(
        protected UserListService $listService,
        protected UserCreateService $createService,
        protected UserFindByIdService $findByIdService,
        protected UserUpdateService $updateService,
        protected UserDeleteService $deleteService,
    ) {}

    protected function perPage(Request $request): int
    {
        $v = (int) $request->query('per_page', 15);

        return max(1, min($v, 10));
    }

    public function index(Request $request): Response
    {
        $items = $this->listService->execute($this->perPage($request));

        return Inertia::render('users/index', [
            'items' => $items,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('users/create');
    }

    public function store(UserStoreRequest $request): RedirectResponse
    {
        $this->createService->execute($request->validated());

        return redirect()->route('users.index')->with('success', 'Created.');
    }

    public function show(string $user): Response
    {
        $userModel = $this->findByIdService->execute($user);
        $userModel->load([
            'accounts' => fn ($query) => $query
                ->orderByDesc('created_at')
                ->with('user'),
        ]);

        return Inertia::render('users/show', [
            'item' => $userModel,
            'accounts' => AccountResource::collection($userModel->accounts)->resolve(),
        ]);
    }

    public function edit(Request $request, string $user): Response|JsonResponse
    {
        $u = $this->findByIdService->execute($user);

        $item = [
            'id' => $u->id,
            'name' => $u->name,
            'username' => $u->username,
            'email' => $u->email,
            'role' => $u->role->value,
            'status' => $u->status->value,
            'kyc_level' => $u->kyc_level->value,
        ];

        if ($request->wantsJson()) {
            return response()->json([
                'item' => $item,
            ]);
        }

        return Inertia::render('users/edit', [
            'item' => $item,
        ]);
    }

    public function update(UserUpdateRequest $request, string $user): RedirectResponse
    {
        $this->updateService->execute($user, $request->validated());

        return redirect()->route('users.index')->with('success', 'Updated.');
    }

    public function destroy(string $user): RedirectResponse
    {
        $this->deleteService->execute($user);

        return redirect()->route('users.index')->with('success', 'Deleted.');
    }
}
