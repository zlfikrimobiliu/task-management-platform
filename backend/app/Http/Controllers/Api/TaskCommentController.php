<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Comment\StoreCommentRequest;
use App\Models\Task;
use App\Models\TaskComment;
use App\Services\RealtimeService;
use Illuminate\Http\JsonResponse;

class TaskCommentController extends Controller
{
    public function __construct(private RealtimeService $realtime) {}

    public function index(Task $task): JsonResponse
    {
        $comments = $task->comments()
            ->with('user')
            ->orderBy('created_at')
            ->get();

        return response()->json(['data' => $comments]);
    }

    public function store(StoreCommentRequest $request, Task $task): JsonResponse
    {
        $comment = TaskComment::create([
            'task_id' => $task->id,
            'user_id' => auth()->id(),
            'comment' => $request->validated('comment'),
            'created_at' => now(),
        ]);

        $comment->load('user');

        $this->realtime->push([
            'type' => 'comment.created',
            'comment' => $comment->toArray(),
        ]);

        return response()->json(['data' => $comment], 201);
    }
}
