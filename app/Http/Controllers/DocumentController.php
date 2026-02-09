<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Document;
use App\Models\DocumentType;
use App\Models\Employee;
use App\Models\ActivityLog;       // <--- IMPORTANTE: Para sa Logs
use Illuminate\Support\Facades\Auth; // <--- IMPORTANTE: Para makilala ang User
use Illuminate\Support\Facades\Storage; // <--- Para sa File Handling

class DocumentController extends Controller
{
    // 1. LISTAHAN: Ibigay ang Document Types para sa Dropdown
    public function getTypes()
    {
        return response()->json(DocumentType::all());
    }

    // 2. UPLOAD: Ang pinaka-importante
    public function upload(Request $request)
    {
        // A. Validation
        $request->validate([
            'employee_id' => 'required|exists:employees,id',
            'document_type_id' => 'required|exists:document_types,id',
            'file' => 'required|file|mimes:pdf,jpg,jpeg,png|max:20480', // 20MB Max
        ]);

        $file = $request->file('file');
        
        // B. Hanapin ang Employee para sa Folder Name
        $employee = Employee::findOrFail($request->employee_id);

        // C. Generate Filename & Path
        // Format: private_docs/EMP-001/2026-02-07-Filename.pdf
        // Mas maganda ito kaysa random hash lang, para madaling basahin sa backup.
        $filename = date('Y-m-d') . '-' . $file->getClientOriginalName();
        
        $path = $file->storeAs(
            "private_docs/{$employee->employee_id_number}", 
            $filename
        );

        // D. Save sa Database
        $document = Document::create([
            'employee_id' => $request->employee_id,
            'document_type_id' => $request->document_type_id,
            'file_path' => $path,
            'date_issued' => $request->date_issued ?? now(),
            'remarks' => $request->remarks,
        ]);

        // E. LOGGING (Safe Mode)
        if (Auth::check()) {
            ActivityLog::create([
                'user_id' => Auth::id(),
                'action' => 'UPLOAD',
                'details' => "Uploaded document type #{$request->document_type_id} for Employee {$employee->last_name}"
            ]);
        }

        // audit log
        ActivityLog::create([
            'user_id' => auth()->id(), // Sino gumawa?
            'action' => 'UPLOAD',      // Anong ginawa?
            'details' => 'Uploaded file: ' . $file->getClientOriginalName(), // Anong file?
            'ip_address' => $request->ip(), // Saang computer?
        ]);

        return response()->json(['message' => 'Upload Success!', 'data' => $document], 201);
    }

    // 3. RETRIEVE: Kunin ang documents ng isang employee
    public function getEmployeeDocuments($employeeId)
    {
        $documents = Document::with('documentType')
                        ->where('employee_id', $employeeId)
                        ->orderBy('created_at', 'desc')
                        ->get();

        return response()->json($documents);
    }

    // --- SINGLE & SMART VIEW FUNCTION ---
    public function view($id)
    {
        $document = \App\Models\Document::findOrFail($id);
        
        // Ito ang path na naka-save sa database (Ex: "private_docs/1/photo.jpg")
        $dbPath = $document->file_path;

        // LISTAHAN NG MGA LUGAR KUNG SAAN TAYO MAGHAHANAP
        // Susubukan natin isa-isa para sure ball.
        $possiblePaths = [
            // Option 1: Standard Private (Laravel 11 Default)
            storage_path('app/private/' . $dbPath), 
            
            // Option 2: Direct App Folder (Old Laravel style)
            storage_path('app/' . $dbPath), 
            
            // Option 3: Public Folder (Baka napunta dito)
            storage_path('app/public/' . $dbPath),
        ];

        // --- THE HUNT BEGINS ---
        foreach ($possiblePaths as $path) {
            // Pag nahanap na, i-return agad!
            if (file_exists($path)) {
                return response()->file($path);
            }
        }

        // --- PAG WALANG NAHANAP SA LAHAT ---
        // Mag-log tayo para makita mo sa laravel.log kung ano ang mga triny niyang paths
        \Log::error("File missing in DB ID: {$id}. Tried paths: " . implode(', ', $possiblePaths));
        
        abort(404, "File not found. Please check storage logs.");
    }

    // 5. DELETE: Ang Tagalinis
    public function deleteDocument($id)
    {
        $document = Document::findOrFail($id);

        // A. Burahin ang Physical File
        // Sinusubukan natin parehong path para sigurado
        if (Storage::exists($document->file_path)) {
            Storage::delete($document->file_path);
        } elseif (file_exists(storage_path('app/private/' . $document->file_path))) {
            unlink(storage_path('app/private/' . $document->file_path));
        }

        // B. LOGGING Muna bago burahin sa DB
        if (Auth::check()) {
            ActivityLog::create([
                'user_id' => Auth::id(),
                'action' => 'DELETE',
                'details' => "Deleted document ID #{$id} (Type: {$document->document_type_id})"
            ]);
        }

        // C. Burahin sa Database
        $document->delete();

        return response()->json(['message' => 'Document deleted successfully']);
    }

    public function destroy($id)
    {
        // 1. Hanapin ang document
        $document = \App\Models\Document::findOrFail($id);

        // --- NEW: LOG THE ACTION (BAGO I-DELETE) ---
        // Importante: Gawin ito bago ang $document->delete() para makuha pa natin details
        if (auth()->check()) {
            \App\Models\ActivityLog::create([
                'user_id' => auth()->id(),
                'action' => 'DELETE FILE', // O kaya "UNDO UPLOAD"
                'details' => "Deleted document ID: {$id} for Employee #{$document->employee_id}. Path: {$document->file_path}",
                'ip_address' => request()->ip()
            ]);
        }
        // ---------------------------------------------

        // 2. Burahin ang Physical File
        $filePath = storage_path('app/' . $document->file_path);
        
        // Smart Delete Logic (Check various paths just in case)
        if (!file_exists($filePath)) {
            // Try private path fallback
            $filePath = storage_path('app/private/' . $document->file_path);
        }

        if (file_exists($filePath)) {
            try {
                unlink($filePath);
            } catch (\Exception $e) {
                \Log::error("Failed to delete physical file: " . $filePath);
            }
        }

        // 3. Burahin sa Database
        $document->delete();

        return redirect()->back()->with('success', 'Document deleted successfully.');
    }

    // --- NEW: BULK DOWNLOAD FUNCTION ---
    public function downloadAll($employeeId)
    {
        $employee = \App\Models\Employee::findOrFail($employeeId);
        $documents = $employee->documents;

        if ($documents->isEmpty()) {
            return redirect()->back()->withErrors(['error' => 'No documents found.']);
        }

        // 1. Setup ZIP Filename
        $zipFileName = strtoupper($employee->last_name . '_' . $employee->first_name) . '_201FILES.zip';
        // Save muna sa public folder para madownload
        $zipPath = storage_path('app/public/' . $zipFileName);

        $zip = new \ZipArchive;
        
        if ($zip->open($zipPath, \ZipArchive::CREATE | \ZipArchive::OVERWRITE) === TRUE) {
            
            $filesAdded = 0;

            foreach ($documents as $doc) {
                // --- ANG FIX ---
                // Dati: storage_path('app/private/private_docs/' . basename($doc->file_path)) -> MALI (Nawawala folder)
                // Ngayon: Kukunin natin ang BUONG path galing sa database at idudugtong sa 'app/private/'
                
                // Result: "C:\...\storage\app\private\private_docs\test-002\image.jpg"
                $fullPath = storage_path('app/private/' . $doc->file_path);
                
                if (file_exists($fullPath)) {
                    // Idagdag sa ZIP. Gamitin ang basename para flat lang sa loob ng zip (walang folder structure)
                    $zip->addFile($fullPath, basename($fullPath));
                    $filesAdded++;
                }
            }
            
            $zip->close();

            // Check kung may laman
            if ($filesAdded === 0) {
                 return redirect()->back()->withErrors([
                    'error' => 'Files missing. System looked at: ' . storage_path('app/private/private_docs/...')
                ]);
            }
        } else {
            return redirect()->back()->withErrors(['error' => 'Could not create Zip Archive.']);
        }

        // 3. Download & Delete
        if (file_exists($zipPath)) {
            return response()->download($zipPath)->deleteFileAfterSend(true);
        }
        
        return redirect()->back()->withErrors(['error' => 'Zip creation failed.']);
    }

    public function store(Request $request)
    {
        // 1. Validate inputs
        $request->validate([
            'employee_id' => 'required|exists:employees,id',
            'document_type_id' => 'required|exists:document_types,id',
            'file' => 'required|file|mimes:jpg,jpeg,png,pdf,docx|max:10240', // Max 10MB
            'remarks' => 'nullable|string|max:255',
        ]);

        // 2. Handle File Upload
        if ($request->hasFile('file')) {
            $file = $request->file('file');
            
            // Generate filename: Date-Type-OrigName
            // Ex: 2023-10-25_Appointment_resume.pdf
            $filename = date('Y-m-d') . '_' . time() . '_' . $file->getClientOriginalName();
            
            // Save to 'private_docs' folder inside storage/app/private
            // Note: Gamitin natin ang private path para secure
            $path = $file->storeAs('private_docs/' . $request->employee_id, $filename, 'local'); // 'local' disk usually points to storage/app

            // 3. Save to Database
            \App\Models\Document::create([
                'employee_id' => $request->employee_id,
                'document_type_id' => $request->document_type_id,
                'file_path' => $path, // Save the path e.g., "private_docs/1/file.jpg"
                'remarks' => $request->remarks,
            ]);

            return redirect()->back()->with('success', 'Document uploaded successfully!');
        }

        return redirect()->back()->with('error', 'File upload failed.');
    }
}