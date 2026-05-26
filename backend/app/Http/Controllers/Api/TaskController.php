<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Task\StoreTaskRequest;
use App\Http\Requests\Task\UpdateTaskRequest;
use App\Http\Requests\Task\BulkUpdateStatusRequest;
use App\Http\Requests\Task\ExportTasksRequest;
use App\Jobs\BulkUpdateTaskStatus;
use App\Jobs\ExportTasksReport;
use App\Jobs\SendTaskAssignedEmail;
use App\Models\Task;
use App\Models\User;
use App\Services\RealtimeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function __construct(private RealtimeService $realtime) {}

    public function index(Request $request): JsonResponse
    {
        $query = Task::with(['assignedUser', 'creator']);

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($priority = $request->query('priority')) {
            $query->where('priority', $priority);
        }

        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($assignedUserId = $request->query('assigned_user_id')) {
            $query->where('assigned_user_id', $assignedUserId);
        }

        $sortBy = $request->query('sort_by', 'created_at');
        $sortDir = $request->query('sort_dir', 'desc');
        $allowedSort = ['created_at', 'due_date', 'priority', 'title'];

        if (in_array($sortBy, $allowedSort, true)) {
            $query->orderBy($sortBy, $sortDir === 'asc' ? 'asc' : 'desc');
        }

        $perPage = min((int) $request->query('per_page', 10), 100);
        $paginator = $query->paginate($perPage);

        return response()->json([
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function show(Task $task): JsonResponse
    {
        $task->load(['assignedUser', 'creator']);

        return response()->json(['data' => $task]);
    }

    public function store(StoreTaskRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['created_by'] = auth()->id();

        $task = Task::create($data);
        $task->load(['assignedUser', 'creator']);

        $this->notifyAssignee($task);
        $this->realtime->push(['type' => 'task.created', 'task' => $task->toArray()]);

        return response()->json(['data' => $task], 201);
    }

    public function update(UpdateTaskRequest $request, Task $task): JsonResponse
    {
        $previousAssignee = $task->assigned_user_id;
        $task->update($request->validated());
        $task->load(['assignedUser', 'creator']);

        if ($task->assigned_user_id && $task->assigned_user_id !== $previousAssignee) {
            $this->notifyAssignee($task);
        }

        $this->realtime->push(['type' => 'task.updated', 'task' => $task->toArray()]);

        return response()->json(['data' => $task]);
    }

    public function destroy(Task $task): JsonResponse
    {
        $taskId = $task->id;
        $task->delete();

        $this->realtime->push(['type' => 'task.deleted', 'task_id' => $taskId]);

        return response()->json(null, 204);
    }

    public function bulkUpdateStatus(BulkUpdateStatusRequest $request): JsonResponse
    {
        $validated = $request->validated();
        BulkUpdateTaskStatus::dispatch($validated['task_ids'], $validated['status']);

        return response()->json([
            'message' => 'Bulk status update queued',
            'task_ids' => $validated['task_ids'],
            'status' => $validated['status'],
        ], 202);
    }

    public function export(ExportTasksRequest $request): JsonResponse
    {
        $format = $request->validated('format') ?? 'csv';
        ExportTasksReport::dispatch(auth()->id(), $format);

        return response()->json([
            'message' => 'Export queued',
            'format' => $format,
            'path_hint' => "storage/app/exports/tasks_".auth()->id().".{$format}",
        ], 202);
    }

    private function notifyAssignee(Task $task): void
    {
        if (! $task->assigned_user_id) {
            return;
        }

        $assignee = User::find($task->assigned_user_id);
        if ($assignee) {
            SendTaskAssignedEmail::dispatch($task, $assignee);
        }
    }
}
