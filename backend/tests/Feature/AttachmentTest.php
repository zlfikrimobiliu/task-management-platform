<?php

namespace Tests\Feature;

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

class AttachmentTest extends TestCase
{
    use RefreshDatabase;

    private function tokenFor(User $user): string
    {
        return JWTAuth::fromUser($user);
    }

    public function test_can_upload_and_download_attachment(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        $task = Task::factory()->create(['created_by' => $user->id]);
        $token = $this->tokenFor($user);

        $upload = $this->withHeader('Authorization', 'Bearer '.$token)
            ->post("/api/tasks/{$task->id}/attachments", [
                'file' => UploadedFile::fake()->image('photo.jpg'),
            ]);

        $upload->assertCreated()->assertJsonStructure(['data' => ['id', 'file_name', 'version']]);
        $attachmentId = $upload->json('data.id');

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->get("/api/attachments/{$attachmentId}/download")
            ->assertOk();
    }

    public function test_reupload_creates_new_version(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        $task = Task::factory()->create(['created_by' => $user->id]);
        $token = $this->tokenFor($user);

        $file = UploadedFile::fake()->create('report.pdf', 100, 'application/pdf');

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->post("/api/tasks/{$task->id}/attachments", ['file' => $file])
            ->assertCreated()
            ->assertJsonPath('data.version', 1);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->post("/api/tasks/{$task->id}/attachments", ['file' => $file])
            ->assertCreated()
            ->assertJsonPath('data.version', 2);
    }
}
