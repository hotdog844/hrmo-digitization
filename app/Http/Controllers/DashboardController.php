<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Employee;
use App\Models\Document; // Import Document Model
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        // 1. BASIC STATS
        $totalEmployees = Employee::count();
        $totalDocuments = Document::count();

        // 2. STORAGE MONITOR (Yung ginawa natin kanina)
        $totalSpaceBytes = disk_total_space('/'); 
        $freeSpaceBytes = disk_free_space('/');
        $usedSpaceBytes = $totalSpaceBytes - $freeSpaceBytes;

        // Convert to GB
        $totalGB = round($totalSpaceBytes / 1024 / 1024 / 1024, 2);
        $usedGB = round($usedSpaceBytes / 1024 / 1024 / 1024, 2);
        $freeGB = round($freeSpaceBytes / 1024 / 1024 / 1024, 2);
        $percentage = round(($usedSpaceBytes / $totalSpaceBytes) * 100);

        // 3. RECENT UPLOADS (Yung request mo ngayon)
        // Kukunin natin ang employee name at document type para sa table
        $recentUploads = Document::with(['employee', 'documentType'])
                                ->latest()
                                ->take(5)
                                ->get();

        // 4. IBATO SA REACT
        return Inertia::render('Dashboard', [
            'stats' => [
                'employees' => $totalEmployees,
                'documents' => $totalDocuments,
                'storage' => [
                    'total' => $totalGB,
                    'used' => $usedGB,
                    'free' => $freeGB,
                    'percent' => $percentage
                ]
            ],
            'recentUploads' => $recentUploads // Ipasa ang listahan
        ]);
    }
}