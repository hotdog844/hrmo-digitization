<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\DocumentType;
use App\Models\Document;

class DigitizationController extends Controller
{
   public function index()
    {
        $documentTypes = \App\Models\DocumentType::orderBy('name')->get();

        // Kunin ang data
        $recentUploads = \App\Models\Document::with(['employee', 'documentType'])
                        ->latest()
                        ->take(10)
                        ->get();

        // Ipasa sa React
        return Inertia::render('Digitization', [
            'documentTypes' => $documentTypes,
            'recentUploads' => $recentUploads, // <--- SIGURADUHING NANDITO ITO
        ]);
    }
}