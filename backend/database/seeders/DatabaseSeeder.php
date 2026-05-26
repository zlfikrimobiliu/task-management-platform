<?php

namespace Database\Seeders;

use App\Models\Task;
use App\Models\TaskComment;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $users = collect([
            ['name' => 'Admin User', 'email' => 'admin@example.com', 'role' => 'admin'],
            ['name' => 'Manager One', 'email' => 'manager@example.com', 'role' => 'manager'],
            ['name' => 'Alice Developer', 'email' => 'alice@example.com', 'role' => 'user'],
            ['name' => 'Bob Designer', 'email' => 'bob@example.com', 'role' => 'user'],
            ['name' => 'Carol QA', 'email' => 'carol@example.com', 'role' => 'user'],
        ])->map(fn (array $data) => User::create([
            ...$data,
            'password' => Hash::make('password'),
        ]));

        $statuses = ['pending', 'in_progress', 'completed', 'cancelled'];
        $priorities = ['low', 'medium', 'high', 'urgent'];

        $tasks = collect();
        for ($i = 1; $i <= 15; $i++) {
            $tasks->push(Task::create([
                'title' => "Task {$i}: Sample work item",
                'description' => "Description for task number {$i}.",
                'status' => $statuses[$i % count($statuses)],
                'priority' => $priorities[$i % count($priorities)],
                'assigned_user_id' => $users->random()->id,
                'created_by' => $users->first()->id,
                'due_date' => now()->addDays($i)->toDateString(),
            ]));
        }

        $commentTexts = [
            'Please review this task.',
            'Blocked waiting for API.',
            'Almost done.',
            'Need more details.',
            'LGTM.',
            'Reassigning to another member.',
            'Updated the requirements.',
            'Testing in progress.',
            'Deployed to staging.',
            'Client approved.',
        ];

        foreach (array_slice($commentTexts, 0, 10) as $index => $text) {
            TaskComment::create([
                'task_id' => $tasks[$index % $tasks->count()]->id,
                'user_id' => $users->random()->id,
                'comment' => $text,
                'created_at' => now()->subMinutes(10 - $index),
            ]);
        }
    }
}
