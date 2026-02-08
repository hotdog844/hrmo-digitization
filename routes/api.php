<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\EmployeeController;
use App\Models\ActivityLog;

// Employee Routes (Kung gagawa ka ng employee mamaya)
// Route::post('/employees', [EmployeeController::class, 'store']);

// Document Routes
Route::get('/document-types', [DocumentController::class, 'getTypes']); // Para sa Dropdown
Route::get('/employee/{id}/documents', [DocumentController::class, 'getEmployeeDocuments']); // Listahan ng files
Route::get('/document/{id}/view', [DocumentController::class, 'viewDocument']); // Para buksan ang file
Route::get('/employees/search', [EmployeeController::class, 'search']); // Para sa Employee Search (Autocomplete)
Route::delete('/document/{id}', [DocumentController::class, 'deleteDocument']); // Para sa Delete Button
Route::get('/employees/list', [EmployeeController::class, 'index']); // Get All
Route::post('/employees/add', [EmployeeController::class, 'store']); // Add New Employee
Route::put('/employees/{id}', [EmployeeController::class, 'update']); // Update Employee Details
Route::get('/logs', function () {
    return ActivityLog::with('user')->latest()->take(50)->get();
}); // Para makita ang recent activity logs (Admin use lang)