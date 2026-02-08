<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Employee;
use App\Models\ActivityLog; 
use Illuminate\Support\Facades\Auth;
use App\Models\Department; // Siguradong imported
use Inertia\Inertia; 

class EmployeeController extends Controller
{
    // 1. EMPLOYEES TAB
    public function index()
    {
        return Inertia::render('Employees', [
            'employees' => Employee::orderBy('created_at', 'desc')->get(),
            // Ipapasa natin ang departments bilang OBJECT LIST
            'departments' => Department::orderBy('name', 'asc')->get() 
        ]);
    }

    // 2. SEARCH API
    public function search(Request $request)
    {
        $query = $request->get('q');
        if (!$query) return response()->json([]);

        $employees = Employee::where('first_name', 'like', "%{$query}%")
                             ->orWhere('last_name', 'like', "%{$query}%")
                             ->orWhere('employee_id_number', 'like', "%{$query}%")
                             ->limit(10)
                             ->get();

        return response()->json($employees);
    }

    // 3. STORE (ADD)
    public function store(Request $request)
    {
        $validated = $request->validate([
            'employee_id_number' => 'required|unique:employees,employee_id_number',
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'department' => 'required|string|max:255',
        ]);

        $employee = Employee::create($validated);

        if (Auth::check()) {
            ActivityLog::create([
                'user_id' => Auth::id(),
                'action' => 'ADD EMPLOYEE',
                'details' => "Added: {$employee->last_name}, {$employee->first_name}",
                'ip_address' => $request->ip()
            ]);
        }

        return redirect()->back()->with('success', 'Employee added!');
    }

    // 4. UPDATE (EDIT)
    public function update(Request $request, $id)
    {
        $employee = Employee::findOrFail($id);

        $validated = $request->validate([
            // ALLOW ID UPDATE:
            // Check kung unique, PERO i-ignore ang sarili niyang ID (para di mag-error na taken na)
            'employee_id_number' => 'required|string|max:255|unique:employees,employee_id_number,' . $id,
            
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'department' => 'required|string|max:255',
        ]);

        // Kunin ang dating department para sa logs
        $oldDept = $employee->department;

        // Update lahat (kasama na ang ID number)
        $employee->update($validated);

        if (Auth::check()) {
            ActivityLog::create([
                'user_id' => Auth::id(),
                'action' => 'UPDATE EMPLOYEE',
                'details' => "Updated Employee {$employee->last_name}. ID/Info changed.",
                'ip_address' => $request->ip()
            ]);
        }

        return redirect()->back()->with('success', 'Employee updated successfully!');
    }

    // 5. DESTROY (DELETE)
    public function destroy($id)
    {
        $employee = Employee::findOrFail($id);
        $employee->delete();

        if (Auth::check()) {
            ActivityLog::create([
                'user_id' => Auth::id(),
                'action' => 'DELETE EMPLOYEE',
                'details' => "Deleted Employee ID: $id",
                'ip_address' => request()->ip()
            ]);
        }

        return redirect()->back();
    }

    // 6. LIBRARY (201 FILES TAB)
    public function library(Request $request)
    {
        $query = Employee::query();

        if ($request->filled('department')) {
            $query->where('department', $request->department);
        }

        if ($request->filled('search')) {
            $term = $request->search;
            $query->where(function($q) use ($term) {
                $q->where('first_name', 'like', "%{$term}%")
                  ->orWhere('last_name', 'like', "%{$term}%")
                  ->orWhere('employee_id_number', 'like', "%{$term}%");
            });
        }

        return Inertia::render('Library', [
            'employees' => $query->orderBy('last_name')->get(),
            'departments' => Department::orderBy('name', 'asc')->get(), // Objects
            'filters' => $request->only(['search', 'department'])
        ]);
    }

    // 7. SHOW PROFILE (FOLDER VIEW)
    public function showProfile($id)
    {
        $employee = Employee::with(['documents.documentType'])->findOrFail($id);
        
        $groupedDocuments = $employee->documents->groupBy(function($item) {
            return $item->documentType ? $item->documentType->name : 'Uncategorized';
        });

        return Inertia::render('EmployeeProfile', [
            'employee' => $employee,
            'groupedDocuments' => $groupedDocuments
        ]);
    }
}