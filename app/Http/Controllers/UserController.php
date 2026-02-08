<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\ActivityLog; // Para ma-record sa logs!
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;

class UserController extends Controller
{
    // 1. LISTAHAN NG USERS
    public function index()
    {
        return Inertia::render('Users/Index', [
            'users' => User::latest()->get()
        ]);
    }

    // 2. CREATE NEW USER
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'role' => 'required|string'
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
        ]);

        // Record to Audit Log
        ActivityLog::create([
            'user_id' => auth()->id(),
            'action' => 'CREATE USER',
            'details' => "Created account for {$user->name} as {$user->role}",
            'ip_address' => $request->ip(),
        ]);

        return redirect()->back();
    }

    // 3. PROMOTE / DEMOTE / UPDATE
    public function update(Request $request, User $user)
    {
        // Kung Role lang ang papalitan (Promote/Demote)
        if ($request->has('role')) {
            $user->update(['role' => $request->role]);
            
            ActivityLog::create([
                'user_id' => auth()->id(),
                'action' => 'UPDATE ROLE',
                'details' => "Changed role of {$user->name} to {$request->role}",
                'ip_address' => $request->ip(),
            ]);
        }

        return redirect()->back();
    }

    // 4. DELETE USER
    public function destroy(User $user)
    {
        $name = $user->name;
        $user->delete();

        ActivityLog::create([
            'user_id' => auth()->id(),
            'action' => 'DELETE USER',
            'details' => "Deleted account of {$name}",
            'ip_address' => request()->ip(),
        ]);

        return redirect()->back();
    }
}