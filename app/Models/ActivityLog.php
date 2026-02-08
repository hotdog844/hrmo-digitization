<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ActivityLog extends Model
{
    use HasFactory;

    // ITO ANG SUSI! 🔑
    // Kapag wala ito, hindi papayag si Laravel na mag-save ka.
    protected $fillable = [
        'user_id',
        'action',
        'details',
    ];

    // Relationship to User (Para makuha ang pangalan ng gumawa)
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}