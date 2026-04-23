<?php

namespace App\Services;

use App\Events\TaskCreated;
use App\Models\Task;
use App\Repositories\TaskRepository;

class TaskService
{
    public function __construct(private readonly TaskRepository $tasks)
    {
    }

    /** @param array<string, mixed> $data */
    public function create(array $data): Task
    {
        $task = $this->tasks->create($data);

        TaskCreated::dispatch($task);

        return $task;
    }

    /** @param array<string, mixed> $data */
    public function update(Task $task, array $data): Task
    {
        return $this->tasks->update($task, $data);
    }
}

