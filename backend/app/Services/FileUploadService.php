<?php

namespace App\Services;

use App\Jobs\ProcessUploadedFile;
use App\Models\Task;
use App\Models\TaskAttachment;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

class FileUploadService
{
    private const MAX_SIZE_BYTES = 52428800;

    private const ALLOWED_MIMES = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'video/mp4', 'video/webm',
    ];

    public function store(Task $task, UploadedFile $file): TaskAttachment
    {
        $this->validateFile($file->getMimeType(), $file->getSize());

        $storedName = Str::uuid()->toString().'.'.$file->getClientOriginalExtension();
        $directory = 'attachments/'.$task->id;
        $path = $file->storeAs($directory, $storedName, 'local');

        return $this->createAttachmentRecord($task, $file->getClientOriginalName(), $path, $file->getSize(), $file->getMimeType() ?? 'application/octet-stream');
    }

    public function storeFromPath(Task $task, string $originalName, string $tempPath, string $mimeType): TaskAttachment
    {
        $size = (int) filesize($tempPath);
        $this->validateFile($mimeType, $size);

        $extension = pathinfo($originalName, PATHINFO_EXTENSION) ?: 'bin';
        $storedName = Str::uuid()->toString().'.'.$extension;
        $directory = 'attachments/'.$task->id;
        $finalPath = $directory.'/'.$storedName;

        Storage::disk('local')->put($finalPath, file_get_contents($tempPath));

        return $this->createAttachmentRecord($task, $originalName, $finalPath, $size, $mimeType);
    }

    public function storeChunk(Task $task, string $uploadId, int $chunkIndex, int $totalChunks, UploadedFile $chunk, string $fileName, ?string $mimeType): ?TaskAttachment
    {
        $chunkDir = "chunks/{$task->id}/{$uploadId}";
        $chunk->storeAs($chunkDir, (string) $chunkIndex, 'local');

        if ($chunkIndex + 1 < $totalChunks) {
            return null;
        }

        $mergedTemp = storage_path('app/'.$chunkDir.'/merged.bin');
        Storage::disk('local')->makeDirectory($chunkDir);
        $handle = fopen($mergedTemp, 'wb');

        for ($i = 0; $i < $totalChunks; $i++) {
            $partPath = Storage::disk('local')->path("{$chunkDir}/{$i}");
            fwrite($handle, file_get_contents($partPath));
        }

        fclose($handle);

        $mime = $mimeType ?? 'application/octet-stream';
        $attachment = $this->storeFromPath($task, $fileName, $mergedTemp, $mime);

        Storage::disk('local')->deleteDirectory($chunkDir);
        @unlink($mergedTemp);

        return $attachment;
    }

    public function deleteFile(TaskAttachment $attachment): void
    {
        Storage::disk('local')->delete($attachment->file_path);
        if ($attachment->thumbnail_path) {
            Storage::disk('local')->delete($attachment->thumbnail_path);
        }
    }

    public function generateThumbnail(TaskAttachment $attachment): void
    {
        if (! str_starts_with($attachment->mime_type, 'image/')) {
            return;
        }

        try {
            $manager = new ImageManager(new Driver());
            $fullPath = Storage::disk('local')->path($attachment->file_path);
            $thumbDir = 'attachments/thumbnails/'.$attachment->task_id;
            $thumbName = pathinfo($attachment->file_path, PATHINFO_FILENAME).'_thumb.jpg';
            $thumbPath = $thumbDir.'/'.$thumbName;

            Storage::disk('local')->makeDirectory($thumbDir);

            $manager->read($fullPath)
                ->scaleDown(300, 300)
                ->toJpeg(80)
                ->save(Storage::disk('local')->path($thumbPath));

            $attachment->update(['thumbnail_path' => $thumbPath]);
        } catch (\Throwable) {
        }
    }

    private function createAttachmentRecord(Task $task, string $fileName, string $path, int $size, string $mimeType): TaskAttachment
    {
        $previous = TaskAttachment::where('task_id', $task->id)
            ->where('file_name', $fileName)
            ->orderByDesc('version')
            ->first();

        $version = $previous ? $previous->version + 1 : 1;

        $attachment = TaskAttachment::create([
            'task_id' => $task->id,
            'file_name' => $fileName,
            'file_path' => $path,
            'file_size' => $size,
            'mime_type' => $mimeType,
            'uploaded_at' => now(),
            'version' => $version,
            'replaces_attachment_id' => $previous?->id,
        ]);

        ProcessUploadedFile::dispatch($attachment);

        return $attachment->fresh();
    }

    private function validateFile(?string $mime, int $size): void
    {
        if ($size > self::MAX_SIZE_BYTES) {
            abort(422, 'File exceeds maximum size of 50MB. Use chunked upload for larger files.');
        }

        if (! in_array($mime, self::ALLOWED_MIMES, true)) {
            abort(422, 'File type is not allowed.');
        }
    }
}
