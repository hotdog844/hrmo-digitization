<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Document extends Model
{
    use HasFactory;

    protected $fillable = [
        'employee_id',
        'document_type_id',
        'file_path',
        'date_issued',
        'remarks',
    ];
    
    // 1. Relationship to Document Type (MERON NA NITO)
    public function documentType()
    {
        return $this->belongsTo(DocumentType::class);
    }

    // 2. Relationship to Employee (ITO ANG KULANG!) <--- IDAGDAG MO ITO
    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }
}