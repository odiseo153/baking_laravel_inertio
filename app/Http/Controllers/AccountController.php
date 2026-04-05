<?php

namespace App\Http\Controllers;

use App\Http\Requests\AccountStoreRequest;
use App\Http\Requests\AccountUpdateRequest;
use App\Http\Resources\AccountResource;
use App\Http\Resources\TransferResource;
use App\Models\Transfer;
use App\Models\User;
use App\Services\Account\AccountCreateService;
use App\Services\Account\AccountDeleteService;
use App\Services\Account\AccountFindByIdService;
use App\Services\Account\AccountListService;
use App\Services\Account\AccountsByUserService;
use App\Services\Account\AccountUpdateService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function __construct(
        protected AccountListService $listService,
        protected AccountsByUserService $AccountsByUserService,
        protected AccountCreateService $createService,
        protected AccountFindByIdService $findByIdService,
        protected AccountUpdateService $updateService,
        protected AccountDeleteService $deleteService,
    ) {}

    protected function perPage(Request $request): int
    {
        $v = (int) $request->query('per_page', 15);

        return max(1, min($v, 1000));
    }

    public function index(Request $request): Response
    {
        $items = $this->listService->execute($this->perPage($request));
        $items = AccountResource::collection($items);

        return Inertia::render('accounts/index', [
            'items' => $items,
        ]);
    }

    public function create(): Response
    {
        $users = User::query()->orderBy('name')->get(['id', 'name']);

        return Inertia::render('accounts/create', [
            'users' => $users,
        ]);
    }

    public function store(AccountStoreRequest $request): RedirectResponse
    {
        $this->createService->execute($request->validated());

        return redirect()->route('accounts.index')->with('success', 'Created.');
    }

    public function show(Request $request, string $account): Response
    {
        $accountModel = $this->findByIdService->execute($account);
        $accountModel->loadMissing('user');

        $perPage = max(1, min((int) $request->query('transfers_per_page', 15), 100));

        $transfersPaginator = Transfer::query()
            ->where(function ($query) use ($accountModel) {
                $query->where('source_account_id', $accountModel->id)
                    ->orWhere('destination_account_id', $accountModel->id);
            })
            ->with(['sourceAccount.user', 'destinationAccount.user'])
            ->orderByDesc('created_at')
            ->paginate($perPage, ['*'], 'transfers_page')
            ->withQueryString();

        $transfersPaginator->setCollection(
            $transfersPaginator->getCollection()->map(function (Transfer $transfer) use ($accountModel, $request) {
                return array_merge(
                    TransferResource::make($transfer)->toArray($request),
                    [
                        'direction' => $transfer->source_account_id === $accountModel->id ? 'sent' : 'received',
                    ]
                );
            })
        );

        return Inertia::render('accounts/show', [
            'item' => AccountResource::make($accountModel)->resolve(),
            'transfers' => $transfersPaginator,
        ]);
    }

    public function edit(Request $request, string $account): Response|JsonResponse
    {
        $accountModel = $this->findByIdService->execute($account);

        $users = User::query()->orderBy('name')->get(['id', 'name']);

        $item = [
            'id' => $accountModel->id,
            'user_id' => $accountModel->user_id,
            'account_number' => $accountModel->account_number,
            'type' => $accountModel->type->value,
            'status' => $accountModel->status->value,
            'balance' => (string) $accountModel->balance,
            'frozen_balance' => (string) $accountModel->frozen_balance,
            'daily_transfer_limit' => (string) $accountModel->daily_transfer_limit,
            'monthly_transfer_limit' => (string) $accountModel->monthly_transfer_limit,
            'currency' => $accountModel->currency,
            'version' => (string) $accountModel->version,
        ];

        if ($request->wantsJson()) {
            return response()->json([
                'item' => $item,
                'users' => $users,
            ]);
        }

        return Inertia::render('accounts/edit', [
            'item' => $item,
            'users' => $users,
        ]);
    }

    public function update(AccountUpdateRequest $request, string $account): RedirectResponse
    {
        $this->updateService->execute($account, $request->validated());

        return redirect()->route('accounts.index')->with('success', 'Updated.');
    }

    public function myAccounts(Request $request): Response
    {
        $userId = $request->user()?->id;

        if ($userId === null) {
            abort(403);
        }

        $items = $this->AccountsByUserService->execute($userId, $this->perPage($request));
        $items = AccountResource::collection($items);

        return Inertia::render('accounts/my-accounts', ['items' => $items]);
    }

    public function destroy(string $account): RedirectResponse
    {
        $this->deleteService->execute($account);

        return redirect()->route('accounts.index')->with('success', 'Deleted.');
    }
}
