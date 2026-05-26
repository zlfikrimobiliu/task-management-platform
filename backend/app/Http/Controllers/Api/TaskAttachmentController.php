<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Attachment\StoreAttachmentRequest;
use App\Http\Requests\Attachment\StoreChunkRequest;
use App\Models\Task;
use App\Models\TaskAttachment;
use App\Services\FileUploadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TaskAttachmentController extends Controller
{
    public function __construct(private FileUploadService $fileUploadService) {}

    public function index(Task $task): JsonResponse
    {
        return response()->json([
            'data' => $task->attachments()->orderByDesc('uploaded_at')->get(),
        ]);
    }

    public function store(StoreAttachmentRequest $request, Task $task): JsonResponse
    {
        $attachment = $this->fileUploadService->store($task, $request->file('file'));

        return response()->json(['data' => $attachment], 201);
    }

    public function uploadChunk(StoreChunkRequest $request, Task $task): JsonResponse
    {
        $validated = $request->validated();
        $attachment = $this->fileUploadService->storeChunk(
            $task,
            $validated['upload_id'],
            (int) $validated['chunk_index'],
            (int) $validated['total_chunks'],
            $request->file('chunk'),
            $validated['file_name'],
            $validated['mime_type'] ?? null,
        );

        if ($attachment === null) {
            return response()->json([
                'message' => 'Chunk received',
                'upload_id' => $validated['upload_id'],
                'chunk_index' => $validated['chunk_index'],
            ]);
        }

        return response()->json(['data' => $attachment], 201);
    }

    public function download(TaskAttachment $attachment): StreamedResponse
    {
        if (! Storage::disk('local')->exists($attachment->file_path)) {
            abort(404, 'File not found');
        }

        return Storage::disk('local')->download(
            $attachment->file_path,
            $attachment->file_name,
        );
    }

    public function destroy(TaskAttachment $attachment): JsonResponse
    {
        $this->fileUploadService->deleteFile($attachment);
        $attachment->delete();

        return response()->json(null, 204);
    }
}
