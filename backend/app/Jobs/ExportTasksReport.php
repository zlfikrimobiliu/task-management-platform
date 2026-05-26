<?php

namespace App\Jobs;

use App\Models\Task;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Storage;

class ExportTasksReport implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public int $userId,
        public string $format = 'csv',
    ) {}

    public function handle(): void
    {
        $tasks = Task::with(['assignedUser', 'creator'])->get();
        $dir = 'exports';
        Storage::disk('local')->makeDirectory($dir);

        if ($this->format === 'pdf') {
            $lines = $tasks->map(fn ($t) => "{$t->id},{$t->title},{$t->status},{$t->priority}")->implode("\n");
            $content = "Task Export Report\n\n".$lines;
            Storage::disk('local')->put("{$dir}/tasks_{$this->userId}.pdf.txt", $content);
        } else {
            $header = "id,title,status,priority,assigned_user_id,due_date\n";
            $rows = $tasks->map(function ($t) {
                return implode(',', [
                    $t->id,
                    '"'.str_replace('"', '""', $t->title).'"',
                    $t->status,
                    $t->priority,
                    $t->assigned_user_id ?? '',
                    $t->due_date?->format('Y-m-d') ?? '',
                ]);
            })->implode("\n");
            Storage::disk('local')->put("{$dir}/tasks_{$this->userId}.csv", $header.$rows);
        }
    }
}
