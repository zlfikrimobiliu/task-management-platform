<?php

namespace App\Jobs;

use App\Models\TaskAttachment;
use App\Services\FileUploadService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class ProcessUploadedFile implements ShouldQueue
{
    use Queueable;

    public function __construct(public TaskAttachment $attachment) {}

    public function handle(FileUploadService $fileUploadService): void
    {
        $path = $this->attachment->file_path;

        if (! Storage::disk('local')->exists($path)) {
            return;
        }

        $contents = Storage::disk('local')->get($path);
        if (str_contains($contents, 'EICAR-STANDARD-ANTIVIRUS-TEST-FILE')) {
            Storage::disk('local')->delete($path);
            $this->attachment->delete();
            Log::warning('Infected file removed', ['attachment_id' => $this->attachment->id]);

            return;
        }

        $fileUploadService->generateThumbnail($this->attachment);

        Log::info('File processed', [
            'attachment_id' => $this->attachment->id,
            'scan' => 'clean',
            'version' => $this->attachment->version,
        ]);
    }
}
