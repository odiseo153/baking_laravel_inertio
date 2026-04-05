<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ManagerRoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, $roles): Response
    {
        $roles = explode(',', $roles);

        if (! in_array($request->user()->role->name, $roles)) {
            abort(403, 'You cannot access this view. You need to have one of the following roles: ['.implode(', ', $roles).']');
        }

        return $next($request);
    }
}
