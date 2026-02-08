<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;

class AdminMiddleware
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Check kung Admin. Kung hindi, sipain palabas (403).
        if (Auth::check() && Auth::user()->role !== 'admin') {
            abort(403, 'ACCESS DENIED: You do not have admin privileges.');
        }

        return $next($request);
    }
}