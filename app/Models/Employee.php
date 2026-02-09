<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Employee extends Model
{
    use HasFactory;

    // ITO ANG KULANG: Listahan ng pwedeng i-save
    protected $fillable = [
        'employee_id_number',
        'first_name',
        'last_name',
        'middle_name',
        'suffix',
        'department',
        'status', 
    ];

    public function documents()
    {
        return $this->hasMany(Document::class);
    }
}