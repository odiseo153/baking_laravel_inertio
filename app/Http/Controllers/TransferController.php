<?php

namespace App\Http\Controllers;

use App\Http\Requests\TransferStoreRequest;
use App\Http\Requests\TransferUpdateRequest;
use App\Http\Resources\TransferResource;
use App\Models\Account;
use App\Services\Transfer\TransferCreateService;
use App\Services\Transfer\TransferDeleteService;
use App\Services\Transfer\TransferFindByIdService;
use App\Services\Transfer\TransferListService;
use App\Services\Transfer\TransferUpdateService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class TransferController extends Controller
{
    public function __construct(
        protected TransferListService $listService,
        protected TransferCreateService $createService,
        protected TransferFindByIdService $findByIdService,
        protected TransferUpdateService $updateService,
        protected TransferDeleteService $deleteService,
    ) {}

    protected function perPage(Request $request): int
    {
        $v = (int) $request->query('per_page', 15);

        return max(1, min($v, 1000));
    }

    public function index(Request $request): Response
    {
        $items = $this->listService->execute($this->perPage($request));
        $items = TransferResource::collection($items);

        return Inertia::render('transfers/index', [
            'items' => $items,
        ]);
    }

    public function create(): Response
    {
        $accounts = $this->accountOptionsForForms();

        return Inertia::render('transfers/create', [
            'accounts' => $accounts,
        ]);
    }

    /**
     * Cuentas para selects en crear/editar transferencias (JSON o Inertia).
     *
     * @return Collection<int, array{id: string, label: string, currency: string, is_my_account: bool}>
     */
    protected function accountOptionsForForms()
    {
        return Account::query()
            ->with('user:id,name')
            ->orderBy('account_number')
            ->get()
            ->map(fn (Account $account) => [
                'id' => $account->id,
                'label' => $account->account_number.' · '.($account->user?->name ?? '—').' · '.$account->currency,
                'currency' => $account->currency,
                'is_my_account' => $account->user_id === auth()->user()->id,
            ]);
    }

    public function store(TransferStoreRequest $request): RedirectResponse
    {
        try {
            $this->createService->execute($request->validated());
        } catch (\Throwable $e) {
            return back()
                ->withInput()
                ->withErrors(['transfer' => $e->getMessage()]);
        }

        return redirect()->route('transfers.index')->with('success', 'Created.');
    }

    public function show(string $transfer): Response
    {
        $item = $this->findByIdService->execute($transfer);

        return Inertia::render('transfers/show', [
            'item' => new TransferResource($item),
        ]);
    }

    public function edit(Request $request, string $transfer): Response|JsonResponse
    {
        $t = $this->findByIdService->execute($transfer);

        $accounts = $this->accountOptionsForForms()->map(fn (array $row) => [
            'id' => $row['id'],
            'label' => $row['label'],
            'currency' => $row['currency'],
        ]);

        $item = [
            'id' => $t->id,
            'reference_code' => $t->reference_code,
            'source_account_id' => $t->source_account_id,
            'destination_account_id' => $t->destination_account_id,
            'amount' => (string) $t->amount,
            'currency' => $t->currency,
            'type' => $t->type->value,
            'status' => $t->status->value,
            'failure_reason' => $t->failure_reason ?? '',
            'fee' => (string) $t->fee,
            'fee_type' => $t->fee_type->value,
            'description' => $t->description ?? '',
        ];

        if ($request->wantsJson()) {
            return response()->json([
                'item' => $item,
                'accounts' => $accounts,
            ]);
        }

        return Inertia::render('transfers/edit', [
            'item' => $item,
            'accounts' => $accounts,
        ]);
    }

    public function update(TransferUpdateRequest $request, string $transfer): RedirectResponse
    {
        try {
            $this->updateService->execute($transfer, $request->validated());
        } catch (\Throwable $e) {
            return back()
                ->withInput()
                ->withErrors(['transfer' => $e->getMessage()]);
        }

        return back()->with('success', 'Updated.');
    }

    public function destroy(string $transfer): RedirectResponse
    {
        $this->deleteService->execute($transfer);

        return redirect()->route('transfers.index')->with('success', 'Deleted.');
    }
}
