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

    // 4. VIEW: Smart View Logic
    public function viewDocument($id)
    {
        $document = Document::findOrFail($id);
        
        // Check Path 1: Standard Storage
        $path = storage_path("app/{$document->file_path}");

        // Check Path 2: Laravel 11 Private Folder (Fallback)
        if (!file_exists($path)) {
            $path = storage_path("app/private/{$document->file_path}");
        }

        // Final Check
        if (!file_exists($path)) {
            abort(404, "File not found inside storage system.");
        }

        return response()->file($path);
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
        $document = Document::findOrFail($id);

        // 1. Burahin ang file sa Folder/Storage
        // Check kung nag-e-exist para iwas error
        if ($document->file_path) {
            // Kailangan tanggalin ang '/storage/' sa path kung meron man
            $relativePath = str_replace('/storage/', '', $document->file_path);
            Storage::disk('public')->delete($relativePath);
        }

        // 2. Record sa Audit Log (BAGO BURAHIN)
        ActivityLog::create([
            'user_id' => auth()->id(),
            'action' => 'DELETE DOCUMENT',
            'details' => 'Deleted file: ' . basename($document->file_path) . ' from Employee ID: ' . $document->employee_id,
            'ip_address' => request()->ip(),
        ]);

        // 3. Burahin sa Database
        $document->delete();

        return redirect()->back();
    }
}