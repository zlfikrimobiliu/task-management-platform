<?php

namespace App\Jobs;

use App\Models\Task;
use App\Services\RealtimeService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class BulkUpdateTaskStatus implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public array $taskIds,
        public string $status,
    ) {}

    public function handle(RealtimeService $realtime): void
    {
        $tasks = Task::with(['assignedUser', 'creator'])
            ->whereIn('id', $this->taskIds)
            ->get();

        foreach ($tasks as $task) {
            $task->update(['status' => $this->status]);
            $realtime->push([
                'type' => 'task.updated',
                'task' => $task->fresh(['assignedUser', 'creator'])->toArray(),
            ]);
        }
    }
}
