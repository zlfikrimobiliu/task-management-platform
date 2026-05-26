<?php

namespace Tests\Feature;

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

class TaskTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsUser(): User
    {
        $user = User::factory()->create(['role' => 'user']);
        $this->withHeader('Authorization', 'Bearer '.JWTAuth::fromUser($user));

        return $user;
    }

    public function test_can_list_and_create_tasks(): void
    {
        $user = $this->actingAsUser();

        Task::factory()->count(3)->create(['created_by' => $user->id]);

        $this->getJson('/api/tasks?per_page=10')
            ->assertOk()
            ->assertJsonStructure(['data', 'meta']);

        $this->postJson('/api/tasks', [
            'title' => 'New API Task',
            'description' => 'From test',
            'status' => 'pending',
            'priority' => 'high',
        ])->assertCreated()
            ->assertJsonPath('data.title', 'New API Task');
    }
}
