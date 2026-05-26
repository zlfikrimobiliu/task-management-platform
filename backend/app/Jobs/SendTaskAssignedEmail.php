<?php

namespace App\Jobs;

use App\Mail\TaskAssignedMail;
use App\Models\Task;
use App\Models\User;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class SendTaskAssignedEmail implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Task $task,
        public User $assignee,
    ) {}

    public function handle(): void
    {
        Mail::to($this->assignee->email)->send(new TaskAssignedMail($this->task));
    }
}
