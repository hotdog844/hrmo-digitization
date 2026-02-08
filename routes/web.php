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

// --- IMPORT NATIN YUNG GINAWA MONG MIDDLEWARE (STEP 1) ---
use App\Http\Middleware\AdminMiddleware;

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

// --- GROUP 1: PARA SA LAHAT (Admin & Staff) ---
Route::middleware(['auth', 'verified'])->group(function () {

    // 1. DASHBOARD
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // 2. DIGITIZATION (Scanner)
    Route::get('/digitization', function () {
        return Inertia::render('Digitization');
    })->name('digitization');

    // 3. EMPLOYEES (Encoding allowed for Staff)
    Route::resource('employees', EmployeeController::class);

    // 4. LIBRARY (Viewing)
    Route::get('/library', [EmployeeController::class, 'library'])->name('library');
    Route::get('/201-files/{id}', [EmployeeController::class, 'showProfile'])->name('employee.profile');
    
    // 5. DOCUMENTS (Upload & Delete)
    Route::post('/upload', [DocumentController::class, 'upload'])->name('documents.upload');
    Route::delete('/document/{id}', [DocumentController::class, 'destroy'])->name('document.delete');

    // 6. PROFILE SETTINGS
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});


// --- GROUP 2: PARA SA ADMIN LANG (Secured) ---
// Ginagamit natin dito yung 'AdminMiddleware::class'
Route::middleware(['auth', 'verified', AdminMiddleware::class])->group(function () {

    // 1. DEPARTMENTS SETTINGS
    Route::resource('departments', DepartmentController::class);

    // 2. USER MANAGEMENT
    Route::resource('users', UserController::class);

    // 3. AUDIT LOGS
    Route::get('/logs', function () {
        return Inertia::render('ActivityLogs');
    })->name('logs');

});


require __DIR__.'/auth.php';