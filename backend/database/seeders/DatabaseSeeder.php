<?php

namespace Database\Seeders;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use App\Models\Project;
use App\Models\Task;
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
        $admin = User::query()->firstOrCreate(
            ['email' => 'admin@example.com'],
            ['name' => 'Admin', 'password' => Hash::make('password'), 'role' => User::ROLE_ADMIN],
        );

        $manager = User::query()->firstOrCreate(
            ['email' => 'manager@example.com'],
            ['name' => 'Manager', 'password' => Hash::make('password'), 'role' => User::ROLE_MANAGER],
        );

        $member = User::query()->firstOrCreate(
            ['email' => 'member@example.com'],
            ['name' => 'Member', 'password' => Hash::make('password'), 'role' => User::ROLE_MEMBER],
        );

        $project = Project::query()->firstOrCreate(
            ['key' => 'DEMO'],
            ['name' => 'Demo Project', 'description' => 'Seeded project for the assessment', 'owner_id' => $manager->id],
        );

        $project->members()->syncWithoutDetaching([
            $manager->id => ['role' => 'manager'],
            $member->id => ['role' => 'member'],
        ]);

        Task::query()->firstOrCreate(
            ['project_id' => $project->id, 'title' => 'First task'],
            [
                'description' => 'Seeded task to verify list/pagination',
                'status' => Task::STATUS_TODO,
                'priority' => 'medium',
                'reporter_id' => $manager->id,
                'assignee_id' => $member->id,
            ],
        );
    }
}
