<?php

namespace App\Http\Controllers;

use App\Models\Department;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Employee;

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
    public function destroy($id)
    {
        $department = Department::findOrFail($id);

        // 1. CHECK: May empleyado ba sa department na ito?
        $count = Employee::where('department', $department->name)->count();

        if ($count > 0) {
            // KAPAG MERON: Ibalik sa user na may Error Message (Bawal i-delete)
            return redirect()->back()->withErrors([
                'error' => "Cannot delete '{$department->name}'. There are {$count} employees assigned to it."
            ]);
        }

        // 2. KAPAG WALA: Ituloy ang delete
        $department->delete();

        return redirect()->back();
    }
}