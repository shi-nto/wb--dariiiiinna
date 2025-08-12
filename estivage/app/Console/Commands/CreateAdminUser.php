<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class CreateAdminUser extends Command
{
    protected $signature = 'admin:create';
    protected $description = 'Create a new admin user';

    public function handle()
    {
        try {
            // Utiliser DB::table au lieu du modèle pour éviter les timestamps
            DB::table('admins')->insert([
                'username' => 'admin1',
                'password' => Hash::make('Admin@2024'),
                'role' => 'admin'
            ]);

            $this->info('Admin user created successfully!');
            $this->info('Username: admin1');
            $this->info('Password: Admin@2024');
        } catch (\Exception $e) {
            $this->error('Error creating admin user: ' . $e->getMessage());
        }
    }
} 