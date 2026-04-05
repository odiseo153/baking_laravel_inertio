<?php

namespace App\Http\Controllers;

use App\Support\BankingOverview;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        return Inertia::render('dashboard', [
            'bankingOverview' => BankingOverview::forUser($request->user()),
        ]);
    }
}
