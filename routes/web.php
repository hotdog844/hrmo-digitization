<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// --- IMPORT CONTROLLERS ---
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DepartmentController;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

// --- DASHBOARD (Updated) ---
// Ito na ang gagamit ng DashboardController para sa Storage Monitor & Stats
Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');


// --- MAIN MODULES (Requires Login) ---
Route::middleware(['auth', 'verified'])->group(function () {

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // 1. DIGITIZATION
    Route::get('/digitization', function () {
        return Inertia::render('Digitization');
    })->name('digitization');

    // 2. EMPLOYEES (CRITICAL: Ito ang magpapagana sa Add, Edit, Delete)
    // Ang 'resource' command ay gumagawa ng routes na:
    // employees.index, employees.store, employees.update, employees.destroy
    Route::resource('employees', EmployeeController::class);

    // 3. LOGS
    Route::get('/logs', function () {
        return Inertia::render('ActivityLogs');
    })->name('logs');

    // 4. UPLOAD
    Route::post('/upload', [DocumentController::class, 'upload'])->name('documents.upload');

    // 5. USER MANAGEMENT
    Route::resource('users', UserController::class);

    // 6. DEPARTMENTS (Ito ang magpapagana sa Department Settings page)
    Route::resource('departments', DepartmentController::class);

    // 7. LIBRARY / 201 FILES
    Route::get('/library', [EmployeeController::class, 'library'])->name('library');
    Route::get('/201-files/{id}', [EmployeeController::class, 'showProfile'])->name('employee.profile');
    Route::delete('/document/{id}', [DocumentController::class, 'destroy'])->name('document.delete');
});


// --- DIGITAL FILING CABINET (Viewing Only) ---
Route::middleware(['auth', 'verified'])->group(function () {
    
    // 1. Main Library Page (Grid View with Filter)
    Route::get('/201-files', [EmployeeController::class, 'library'])->name('library');

    // 2. Specific Profile Page (Folder View)
    Route::get('/201-files/{id}', [EmployeeController::class, 'showProfile'])->name('employee.profile');

    // DELETE DOCUMENT ROUTE
    Route::delete('/document/{id}', [DocumentController::class, 'destroy'])->name('document.delete');

});


// --- USER PROFILE SETTINGS ---
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});


require __DIR__.'/auth.php';