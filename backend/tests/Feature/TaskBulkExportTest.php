<?php

namespace Tests\Feature;

use App\Jobs\BulkUpdateTaskStatus;
use App\Jobs\ExportTasksReport;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

class TaskBulkExportTest extends TestCase
{
    use RefreshDatabase;

    public function test_bulk_status_update_is_queued(): void
    {
        Queue::fake();
        $user = User::factory()->create();
        $tasks = Task::factory()->count(2)->create(['created_by' => $user->id]);
        $token = JWTAuth::fromUser($user);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/api/tasks/bulk-status', [
                'task_ids' => $tasks->pluck('id')->all(),
                'status' => 'completed',
            ])
            ->assertAccepted();

        Queue::assertPushed(BulkUpdateTaskStatus::class);
    }

    public function test_export_is_queued(): void
    {
        Queue::fake();
        $user = User::factory()->create();
        $token = JWTAuth::fromUser($user);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/api/tasks/export', ['format' => 'csv'])
            ->assertAccepted();

        Queue::assertPushed(ExportTasksReport::class);
    }
}
