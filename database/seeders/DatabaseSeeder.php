<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. GUMAWA NG SUPER ADMIN (Ito ang matitira)
        User::create([
            'name' => 'HRMO Admin',
            'email' => 'admin@hrmo.com', // Palitan mo ng email na gusto mo
            'password' => Hash::make('password'), // Palitan mo ng password na gusto mo
            'role' => 'admin', // Siguraduhing may 'role' column ka sa users table
        ]);

        // Optional: Pwede ka rin mag-add ng default Departments dito kung gusto mo
        // \App\Models\Department::create(['name' => 'HRMO']);
        // \App\Models\Department::create(['name' => 'ACCOUNTING']);
    }
}