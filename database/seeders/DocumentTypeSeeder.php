<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\DocumentType;

class DocumentTypeSeeder extends Seeder
{
    public function run()
    {
        $types = [
            'Appointment (CSC Form 33)',
            'Assumption to Duty',
            'Oath of Office',
            'Personal Data Sheet (CSC Form 212)',
            'Position Description Form',
            'Certificate of Eligibilities/Licenses',
            'Designation Orders',
            'Statement of Assets, Liabilities and Networth (SALN)',
            'Notice of Salary Adjustments',
            'Medical Certificate (CSC Form 211)',
            'NBI Clearance',
            'School Diplomas / TOR',
            'Marriage Contract',
            'Certificate of Leave Balances',
            'Clearance from Property/Money',
            'Commendations/Awards',
            'Contract of Service',
            'Others (Form 203)',
            'Certificates of Training',
            'Personnel Selection Board',
            'Service Record',
            'Communications',
            'IPCR'
        ];

        foreach ($types as $type) {
            DocumentType::create(['name' => $type]);
        }
    }
}