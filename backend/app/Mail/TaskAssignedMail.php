<?php

namespace App\Mail;

use App\Models\Task;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class TaskAssignedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Task $task) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'New Task Assigned: '.$this->task->title,
        );
    }

    public function content(): Content
    {
        return new Content(
            text: 'mail.task-assigned',
            with: [
                'taskTitle' => $this->task->title,
                'priority' => $this->task->priority,
                'dueDate' => $this->task->due_date?->format('Y-m-d') ?? 'N/A',
            ],
        );
    }
}
