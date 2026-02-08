<?php

namespace App\Http\Controllers;

use App\Models\Department;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DepartmentController extends Controller
{
    // 1. Show List
    public function index()
    {
        return Inertia::render('Departments/Index', [
            'departments' => Department::latest()->get()
        ]);
    }

    // 2. Add Department
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255|unique:departments,name'
        ]);

        Department::create([
            'name' => strtoupper($request->name) // Gawing ALL CAPS para uniform
        ]);

        return redirect()->back();
    }

    // 3. Delete Department
    public function destroy(Department $department)
    {
        $department->delete();
        return redirect()->back();
    }
}