<?php

namespace App\Listeners;

use App\Events\TaskCreated;
use Illuminate\Support\Facades\Log;

class LogTaskCreated
{
    public function handle(TaskCreated $event): void
    {
        Log::info('Task created', [
            'task_id' => $event->task->id,
            'project_id' => $event->task->project_id,
            'reporter_id' => $event->task->reporter_id,
            'assignee_id' => $event->task->assignee_id,
        ]);
    }
}

